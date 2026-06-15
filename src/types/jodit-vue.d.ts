declare module 'jodit-vue' {
  import { DefineComponent } from 'vue';
  const JoditEditor: DefineComponent<any, any, any>;
  export { JoditEditor };
  export default JoditEditor;
}
