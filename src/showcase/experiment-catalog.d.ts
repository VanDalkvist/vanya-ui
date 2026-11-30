declare module "virtual:experiment-catalog" {
  const records: import("./experiment-types").ExperimentRecord[];
  export default records;
}
