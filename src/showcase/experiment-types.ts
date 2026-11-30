export type ExperimentStatus = "planned"|"running"|"draft"|"pass"|"fail"|"blocked"|"deferred"|"completed"|"superseded";
export interface ExperimentRecord {
  id:string;
  title:string;
  question:string;
  status:ExperimentStatus;
  updated:string;
  preview:{url:string;kind:"html"|"image";label:string}|null;
}
