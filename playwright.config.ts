import {defineConfig,devices} from '@playwright/test'

export default defineConfig({
  testDir:'./e2e',
  use:{baseURL:'http://127.0.0.1:8080',acceptDownloads:true},
  projects:[
    {name:'desktop',use:{...devices['Desktop Chrome']}},
    {name:'mobile',use:{...devices['Pixel 5']}}
  ],
  webServer:{command:'npm start',url:'http://127.0.0.1:8080/health',reuseExistingServer:false}
})
