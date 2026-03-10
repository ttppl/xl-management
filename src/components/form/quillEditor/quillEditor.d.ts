
declare namespace QuillEditor{
    import Delta from "quill-delta/src/Delta";
    interface CustomToolBarItem{
        /** 工具名称，可用于覆盖原有工具 */
        name: string;
        /** 工具图标 */
        icon?: string;
        /** 处理函数 */
        handler?: (value: any) => void;
    }
    interface QuillEditorProps{
        mode?:'delta'|'html'|'text'
        /** 初始化高度 */
        height?:string
        value?: string|Delta;
        onChange?: (value: string|Delta) => void;
        disabled?: boolean;
        customTool?:CustomToolBarItem[]
    }
    interface QuillEditorRef {
        insertText: (text: string) => void;
        getHtmlContent:()=>string|undefined
        setHtmlContent:(html:string)=>void
        getTextContent:()=>string|undefined
        setTextContent:(text:string)=>void
        getDeltaContent:()=>Delta
        setDeltaContent:(delta:any)=>void
    }
    type QuillDelta = Delta
}
