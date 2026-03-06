import Quill from "quill";

declare module 'react-load-script'
declare global {
    interface Window {
        monaco: any;
        require: any;
        Quill:typeof Quill
    }
}
