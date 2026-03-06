declare namespace QuillEditor{
    interface CustomToolBarItem{
        /** 工具名称，可用于覆盖原有工具 */
        name: string;
        /** 工具图标 */
        icon?: string;
        /** 处理函数 */
        handler?: (value: any) => void;
    }
    interface QuillEditorProps{
        /** 初始化高度 */
        height?:string
        value?: string;
        onChange?: (value: string) => void;
        disabled?: boolean;
        customTool?:CustomToolBarItem[]
    }
    interface QuillEditorRef {
        insertText: (text: string) => void;
    }
}
