export type ReleaseStatus={state:string;current:string;target:string|null;reason:string|null;at:number};
export interface ReleaseController{check():Promise<void>;hold():()=>void;observeFragment(version:string):boolean}
export interface ControllerOptions{current:string;readVersion:()=>Promise<{ok:boolean;version?:string;update?:boolean;reason?:string}>;visible:()=>boolean;navigate:(record:{target:string;at:number})=>void;onState?:(state:ReleaseStatus)=>void;clock?:()=>number;lastAttempt?:{target:string;at:number}|null;cooldown?:number}
export function createReleaseController(options:ControllerOptions):ReleaseController;
export function installBrowserReleaseUpdate(createController:typeof createReleaseController,config:{current:string;endpoint?:string;storageKey?:string;headers?:{client:string;previous:string};onState?:(state:ReleaseStatus)=>void;pollMs?:number}):ReleaseController&{dispose():void;initialState:unknown};
