import assert from 'node:assert/strict';
import test from 'node:test';
import {newRun} from '../apps/cove/spire-of-tides/versions/1.0.7/package/adventure.js';
import {campaignFloor} from '../apps/cove/spire-of-tides/versions/1.0.7/package/campaign.js';
import {keeperHit} from '../apps/cove/spire-of-tides/versions/1.0.7/package/map-art.js';
import {drawRegionalKeeper,regionalSize} from '../apps/cove/spire-of-tides/versions/1.0.7/package/regional-keepers.js';
import {residentSpots} from '../apps/cove/spire-of-tides/versions/1.0.7/package/people.js';

test('regional keepers can be inspected on their visible silhouettes and leave the map after the fight',()=>{
  const state=newRun();
  for(let zone=0;zone<4;zone++){
    const floor=(zone+1)*10,grid=campaignFloor(state,floor),residents=residentSpots(floor,grid);
    const pos=grid.join('').indexOf('Q'),{width,height}=regionalSize(zone);
    const left=pos%13*24+12-Math.floor(width/2),top=Math.floor(pos/13)*24+(zone===3?34:22)-height;
    const paint=new Set();
    drawRegionalKeeper((x,y,w,h)=>{
      for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)paint.add(j*312+i);
    },zone,left,top);
    let extension;
    for(let y=top;y<top+height;y++)for(let x=left;x<left+width;x++){
      const row=Math.floor(y/24),column=Math.floor(x/24),cell=row*13+column;
      const visible=paint.has(y*312+x)&&'#.>Q'.includes(grid[row][column])&&!residents.some(r=>r.pos===cell);
      assert.equal(keeperHit(grid,[],x,y,zone,residents),visible?pos:null);
      if(visible&&cell!==pos)extension={x,y,row,column,cell};
    }
    assert.ok(extension,`keeper on floor ${floor} has no clickable pixels beyond its tile`);
    const {x,y,row,column,cell}=extension;
    assert.equal(keeperHit(grid,[pos],x,y,zone,residents),null);
    assert.equal(keeperHit(grid,[],x,y,zone,[{pos:cell}]),null);
    const withLoot=[...grid];
    withLoot[row]=grid[row].slice(0,column)+'h'+grid[row].slice(column+1);
    assert.equal(keeperHit(withLoot,[],x,y,zone,residents),null);
  }
});
