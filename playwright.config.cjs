const {defineConfig,devices}=require('playwright/test');
module.exports=defineConfig({
  testDir:'./tests/browser',timeout:45000,fullyParallel:true,
  forbidOnly:!!process.env.CI,failOnFlakyTests:!!process.env.CI,retries:process.env.CI?1:0,
  reporter:[['list'],['html',{open:'never'}],['junit',{outputFile:'test-results/e2e.xml'}],['./tests/reporters/quality.cjs']],
  use:{baseURL:process.env.TEST_BASE_URL||'http://127.0.0.1:4173',launchOptions:process.env.TEST_BROWSER_EXECUTABLE?{executablePath:process.env.TEST_BROWSER_EXECUTABLE}:{},trace:'retain-on-failure',screenshot:'only-on-failure'},
  webServer:{command:'node scripts/server.cjs',url:process.env.TEST_BASE_URL||'http://127.0.0.1:4173',reuseExistingServer:!process.env.CI},
  projects:[
    {name:'firefox',use:{...devices['Desktop Firefox'],launchOptions:{}}},
    {name:'webkit',use:{...devices['Desktop Safari'],launchOptions:{}}},
    {name:'mobile-webkit',use:{...devices['iPhone 13'],defaultBrowserType:'webkit',launchOptions:{}}},
    {name:'chromium',use:{...devices['Desktop Chrome']}},
    {name:'mobile',use:{...devices['iPhone 13'],defaultBrowserType:'chromium'}}
  ]
});
