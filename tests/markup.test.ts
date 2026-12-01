import {describe,it,expect} from 'vitest';
import {validAddress,placeLabel} from '../src/markup/core';
import {createMarkup} from '../src/markup';

describe('markup contract',()=>{
  it('accepts explicit nested addresses only',()=>{
    expect(['Z01','E08.3','E100.2.4'].every(validAddress)).toBe(true);
    expect(['e01','E1','E08.x','E02.','Z',''].some(validAddress)).toBe(false);
  });
  it('places labels deterministically without collision and reports exhaustion',()=>{
    const target={left:20,top:20,right:60,bottom:40},viewport={left:0,top:0,right:100,bottom:100};
    const a=placeLabel(target,30,15,viewport,[],false)!;
    expect(a).toEqual(placeLabel(target,30,15,viewport,[],false));
    const b=placeLabel(target,30,15,viewport,[a],false)!;
    expect(b).toBeTruthy();
    expect(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top).toBe(true);
    expect(placeLabel(target,200,15,viewport,[],false)).toBeNull();
    expect(placeLabel(target,30,15,viewport,[viewport],false)).toBeNull();
  });
  it('has explicit ownership and idempotent teardown',()=>{
    const a=createMarkup({root:document,scope:'example'});
    const b=createMarkup({root:document,scope:'another'});
    expect(a.getTargets()).toEqual([]);
    try{
      a.setMode('addresses');
      expect(()=>b.setMode('addresses')).toThrow(/one active/);
      a.setMode('off');
      b.setMode('components');
      b.destroy();b.destroy();
      expect(b.getTargets()).toEqual([]);
      expect(()=>b.setMode('addresses')).toThrow(/destroyed/);
    }finally{a.destroy();b.destroy();}
    expect(document.querySelector('[data-vui-markup-layer]')).toBeNull();
  });
});
