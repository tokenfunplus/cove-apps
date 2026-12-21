// Drive the visible list rather than assigning through the backing field.
module.exports=async (page,selector,option,position=0)=>{
  const model=page.locator(selector).nth(position);
  const index=await model.evaluate((node,item)=>Array.from(node.options).findIndex(o=>
    typeof item==="string"?o.value===item:item.label?o.label===item.label:o.index===item.index),option);
  if(index<0)throw Error("Unknown option in "+selector);
  await model.locator("xpath=following-sibling::button[1]").click();
  await page.locator(".cv-popup [role=option]").nth(index).click();
};
