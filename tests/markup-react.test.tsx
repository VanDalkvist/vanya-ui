import React,{StrictMode} from 'react';
import {render,act,fireEvent,screen} from '@testing-library/react';
import {describe,it,expect} from 'vitest';
import {useMarkup,MarkupModeControl} from '../src/markup/react';
import {createMarkup,type MarkupMode} from '../src/markup';

function Fixture({mode}:{mode:MarkupMode}){
  useMarkup({root:document,scope:'example',mode});
  return <button data-tag="E01">Apply</button>;
}
describe('React markup adapter',()=>{
  it('releases ownership across StrictMode, mode changes and unmount',()=>{
    const app=render(<StrictMode><Fixture mode="addresses"/></StrictMode>);
    const probe=createMarkup({root:document,scope:'probe'});
    try{
      expect(()=>probe.setMode('addresses')).toThrow(/one active/);
      app.rerender(<StrictMode><Fixture mode="off"/></StrictMode>);
      act(()=>probe.setMode('addresses'));
      act(()=>probe.setMode('off'));
      app.rerender(<StrictMode><Fixture mode="components"/></StrictMode>);
      expect(()=>probe.setMode('addresses')).toThrow(/one active/);
      app.unmount();
      act(()=>probe.setMode('addresses'));
    }finally{app.unmount();probe.destroy();}
  });
});

it('uses the shared controlled mode selector with caller-owned labels',()=>{
  function Controlled(){
    const [mode,setMode]=React.useState<MarkupMode>('off');
    return <MarkupModeControl mode={mode} onChange={setMode} label="Review" labels={{off:'Off',addresses:'Addresses',components:'Components'}}/>;
  }
  const app=render(<Controlled/>);
  try{
    expect(screen.getByRole('button',{name:'Off'})).toHaveAttribute('aria-pressed','true');
    fireEvent.click(screen.getByRole('button',{name:'Addresses'}));
    expect(screen.getByRole('button',{name:'Addresses'})).toHaveAttribute('aria-pressed','true');
    expect(screen.getByRole('button',{name:'Off'})).toHaveAttribute('aria-pressed','false');
  }finally{app.unmount();}
});
