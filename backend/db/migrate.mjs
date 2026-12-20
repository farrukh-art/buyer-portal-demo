import {createHash} from 'node:crypto'
import {readFileSync,readdirSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

export async function migrate(pool) {
  const dir=new URL('./migrations/', import.meta.url)
  const files=readdirSync(dir).filter(name=>/^\d{3}_\w+\.sql$/.test(name)).sort()
  const client=await pool.connect()
  const applied=[]
  try {
    await client.query('BEGIN')
    await client.query('SELECT pg_advisory_xact_lock(853933)')
    await client.query('CREATE TABLE IF NOT EXISTS schema_migrations(name TEXT PRIMARY KEY, checksum TEXT NOT NULL, applied_at TIMESTAMPTZ DEFAULT now())')
    for(const name of files){
      const sql=readFileSync(new URL(name,dir),'utf8')
      const checksum=createHash('sha256').update(sql).digest('hex')
      const {rows}=await client.query('SELECT checksum FROM schema_migrations WHERE name=$1',[name])
      if(rows.length){
        if(rows[0].checksum!==checksum)throw Error('Modified migration: '+name)
        continue
      }
      await client.query(sql)
      await client.query('INSERT INTO schema_migrations(name,checksum) VALUES ($1,$2)',[name,checksum])
      applied.push(name)
    }
    await client.query('COMMIT')
    return applied
  } catch(error){
    await client.query('ROLLBACK')
    throw error
  } finally {client.release()}
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  if(!process.env.DATABASE_URL)throw Error('DATABASE_URL is required')
  const {Pool}=await import('pg')
  const pool=new Pool({connectionString:process.env.DATABASE_URL})
  try {console.log('Applied migrations:',await migrate(pool))}
  finally {await pool.end()}
}
