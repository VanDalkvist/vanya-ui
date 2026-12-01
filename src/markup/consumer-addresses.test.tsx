import {render,screen,fireEvent} from '@testing-library/react';
import {describe,it,expect} from 'vitest';
import {NavLinks} from '../components/NavLinks';
import {SegmentedControl} from '../components/SegmentedControl';
import {FilterSelect} from '../components/FilterSelect';
import {VersionLabel} from '../components/VersionLabel';
import {EnergyRadar} from '../components/EnergyRadar';
describe('caller-owned markup addresses',()=>{
 it('forwards stable item addresses to actual navigation and filter buttons',()=>{
  const {container,rerender}=render(<><NavLinks items={[{id:'a',label:'A',href:'/a',markupTag:'E01'},{id:'b',label:'B',markupTag:'E02'}]}/><SegmentedControl items={[{id:'7',label:'Seven',markupTag:'E04'},{id:'30',label:'Thirty',markupTag:'E05'}]} value="7" onChange={()=>{}}/></>);
  expect(screen.getByRole('link',{name:'A'}).getAttribute('data-tag')).toBe('E01');expect(screen.getByRole('button',{name:'B'}).getAttribute('data-tag')).toBe('E02');expect(screen.getByRole('button',{name:'Seven'}).getAttribute('data-tag')).toBe('E04');
  rerender(<SegmentedControl items={[{id:'30',label:'Thirty',markupTag:'E05'},{id:'7',label:'Seven',markupTag:'E04'}]} value="30" onChange={()=>{}}/>);
  expect(container.querySelector('[data-tag="E04"]')?.textContent).toBe('Seven');
 });
 it('forwards addresses to trigger, portal and version glyph',()=>{
  const {container}=render(<><FilterSelect label="Project" value="" options={[]} searchable onValueChange={()=>{}} markupTag="E21" menuMarkupTag="E21.1" searchMarkupTag="E21.2"/><VersionLabel version="1.0.0" markupTag="E10" statusMarkupTag="E10.1" status={{glyph:'check',label:'Current'}}/><EnergyRadar items={[{id:'a',label:'A',count:1,percentage:100,markupTag:'E61.1'}]}/></>);
  fireEvent.click(container.querySelector('[data-tag="E21"]')!);expect(document.querySelector('[data-tag="E21.1"]')).not.toBeNull();expect(screen.getByRole('searchbox').getAttribute('data-tag')).toBe('E21.2');expect(screen.getByRole('button',{name:'Current'}).getAttribute('data-tag')).toBe('E10.1');expect(container.querySelector('[data-tag="E61.1"]')?.textContent).toContain('A');
 });
});
