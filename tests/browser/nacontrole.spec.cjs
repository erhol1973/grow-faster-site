const {test,expect}=require('playwright/test');
const {verifyPublicSite}=require('../../scripts/verify-production.cjs');
test('de publieke nacontrole slaagt op het gebouwde pakket en verstuurt niets',async({page,baseURL})=>{
  const verslag=await verifyPublicSite(page,baseURL);
  expect(verslag.paginas).toHaveLength(11);expect(verslag.schrijfacties).toBe(0);
});
