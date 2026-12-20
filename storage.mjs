// One isolated snapshot per anonymous demo. Compare-and-swap prevents lost updates.
export async function openStore(url, path = ':memory:') {
  if (url) {
    const {Pool} = await import('pg')
    const pool = new Pool({connectionString:url,max:4})
    await pool.query('CREATE TABLE IF NOT EXISTS snapshots (id TEXT PRIMARY KEY, revision INTEGER NOT NULL, data JSONB NOT NULL, expires BIGINT NOT NULL)')
    return {
      async read(id) {
        const {rows} = await pool.query('SELECT data FROM snapshots WHERE id=$1 AND expires>$2',[id,Date.now()])
        return rows[0]?.data
      },
      async save(id, previous, data) {
        const now=Date.now()
        await pool.query('DELETE FROM snapshots WHERE expires <= $1',[now])
        const args=[id,data.revision,data,now+86400000]
        const result = previous===null
          ? await pool.query('INSERT INTO snapshots VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING',args)
          : await pool.query('UPDATE snapshots SET revision=$2,data=$3,expires=$4 WHERE id=$1 AND revision=$5',[...args,previous])
        return result.rowCount===1
      },
      close:()=>pool.end()
    }
  }
  const {DatabaseSync}=await import('node:sqlite')
  const db=new DatabaseSync(path)
  db.exec('CREATE TABLE IF NOT EXISTS snapshots (id TEXT PRIMARY KEY, revision INTEGER NOT NULL, data TEXT NOT NULL, expires INTEGER NOT NULL)')
  return {
    async read(id) {
      const row=db.prepare('SELECT data FROM snapshots WHERE id=? AND expires>?').get(id,Date.now())
      return row && JSON.parse(row.data)
    },
    async save(id, previous, data) {
      const now=Date.now()
      db.prepare('DELETE FROM snapshots WHERE expires<=?').run(now)
      const args=[data.revision,JSON.stringify(data),now+86400000,id]
      const result=previous===null
        ? db.prepare('INSERT OR IGNORE INTO snapshots(revision,data,expires,id) VALUES(?,?,?,?)').run(...args)
        : db.prepare('UPDATE snapshots SET revision=?,data=?,expires=? WHERE id=? AND revision=?').run(...args,previous)
      return result.changes===1
    },
    close:()=>db.close()
  }
}
