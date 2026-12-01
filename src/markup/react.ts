import {useEffect,useRef} from 'react';
import {createMarkup,type MarkupController,type MarkupOptions} from './index';
export {MarkupModeControl,type MarkupModeControlProps} from './mode-control';

export type UseMarkupOptions=Omit<MarkupOptions,'root'>&{root:Document|Element|null};
/** The host owns mode and root. Effects own controller lifetime. */
export function useMarkup({root,scope,mode='off'}:UseMarkupOptions){
  const controller=useRef<MarkupController|null>(null);
  useEffect(()=>{
    if(!root)return;
    const instance=createMarkup({root,scope});
    controller.current=instance;
    return ()=>{instance.destroy();if(controller.current===instance)controller.current=null;};
  },[root,scope]);
  useEffect(()=>{controller.current?.setMode(mode);},[root,scope,mode]);
  return controller;
}
