import {SegmentedControl} from '../components/SegmentedControl';
import type {MarkupMode} from './index';

export interface MarkupModeControlProps {
  mode:MarkupMode;
  onChange:(mode:MarkupMode)=>void;
  labels:Record<MarkupMode,string>;
  label:string;
  disabled?:boolean;
}
export function MarkupModeControl({mode,onChange,labels,label,disabled}:MarkupModeControlProps){
  return <SegmentedControl<MarkupMode> semantics="filters" size="sm" aria-label={label}
    value={mode} onChange={onChange} disabled={disabled}
    items={(['off','addresses','components'] as const).map(id=>({id,label:labels[id]}))}/>;
}
