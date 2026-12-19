import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
 testDir:"./tests", fullyParallel:false, retries:0, reporter:[["list"],["html",{outputFolder:"playwright-report",open:"never"}]],
 use:{baseURL:"http://127.0.0.1:4173",trace:"retain-on-failure",screenshot:"only-on-failure"},
 projects:[{name:"chromium-desktop",use:{...devices["Desktop Chrome"],viewport:{width:1440,height:1000}}},{name:"chromium-tablet",use:{browserName:"chromium",viewport:{width:768,height:1024},deviceScaleFactor:2,isMobile:true,hasTouch:true}},{name:"chromium-mobile",use:{browserName:"chromium",viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}}],
 webServer:{command:"python -m http.server 4173",url:"http://127.0.0.1:4173",reuseExistingServer:!process.env.CI,timeout:30000}
});
