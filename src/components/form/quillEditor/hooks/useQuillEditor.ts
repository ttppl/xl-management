import {Ref, useEffect, useImperativeHandle, useRef, useState} from "react";
import Quill from "quill";
import {loadScriptResource, loadStyleResource} from "../../../../utils/domUtils";
import {showFailMessage} from "../../../../utils/message";
import {getCustomToolBarHandler, initIcon, toolbarOptions} from "../utils/toolbar";
import hljs from 'highlight.js';
import 'highlight.js/styles/atom-one-dark.css'

function useQuillEditor({
                            mode = 'html',
                            value,
                            onChange,
                            disabled,
                            customTool
                        }: QuillEditor.QuillEditorProps, ref: Ref<QuillEditor.QuillEditorRef>) {
    const [loadingScript, setLoadingScript] = useState(!window.Quill);
    const [loadingMessage, setLoadingMessage] = useState('编辑器加载中');
    const containerRef = useRef<HTMLDivElement>(null)
    const quillInstance = useRef<Quill>()
    const localValue = useRef<string|QuillEditor.QuillDelta|undefined>(value || '')

    const initToolBar = () => {
        if (!window.Quill) {
            return {}
        }
        const Icons = initIcon();
        if (customTool) {
            for (const customToolElement of customTool) {
                if (customToolElement.icon) {
                    Icons[customToolElement.name] = customToolElement.icon;
                }
            }
        }
        const toolBar = {
            container: [...toolbarOptions, customTool?.map((c) => {
                if (c.name && c.icon) {
                    return c.name
                }
            }).filter(Boolean)].filter(Boolean),
            handlers: {
                ...getCustomToolBarHandler(quillInstance),
                ...customTool?.reduce((t, c) => {
                    t[c.name] = c.handler;
                    return t;
                }, {} as any),
            }
        }
        if (quillInstance.current) {
            const toolbarInst: any = quillInstance.current?.getModule('toolbar');
            toolbarInst.container = toolBar.container
            toolbarInst.handlers = toolBar.handlers// {...toolbarInst.handlers,...toolBar.handlers}
        }
        return toolBar
    };

    useEffect(() => {
        if (!window.Quill) {
            // window.hljs = hljs;
            Promise.all([
                loadScriptResource('https://www.lzxll.com/api/file/lib/quill.js'),
                loadStyleResource('https://www.lzxll.com/api/file/lib/quill.snow.css')
            ]).then(res => {
                if (res.every(result => result === 'success')) {
                    if (!window.Quill) {
                        setLoadingMessage('脚本发生冲突，请刷新页面后重试！')
                    } else {
                        setLoadingScript(false);
                    }
                } else {
                    showFailMessage('脚本加载失败，请刷新页面后重试！')
                }
            })
        }
    }, []);
    useEffect(() => {
        if (!loadingScript) {
            if (window.Quill && containerRef.current) {
                quillInstance.current = new window.Quill(containerRef.current, {
                    theme: 'snow',
                    modules: {
                        syntax: {
                            hljs
                        },
                        toolbar: initToolBar()
                    },
                    readOnly: disabled,
                });
                quillInstance.current.root.innerHTML = value || '';
                quillInstance.current?.on('text-change', (delta, oldDelta, source) => {
                    console.log(123)
                    if(mode==='html'){
                        const htmlValue = quillInstance.current?.root.innerHTML || '';
                        localValue.current = htmlValue;
                        onChange?.(htmlValue);
                    }
                    if(mode==='delta'){
                        const delta = quillInstance.current?.getContents()
                        localValue.current = delta;
                        onChange?.(delta);
                    }
                    if(mode==='text'){
                        const text = quillInstance.current?.getText()
                        localValue.current = text;
                        onChange?.(text);
                    }
                });
            }
        }
    }, [loadingScript])

    useEffect(() => {
        if (quillInstance.current && value !== localValue.current) {
            if(mode==='html') {
                // quillInstance.current.clipboard.dangerouslyPasteHTML(value||'','user')
                quillInstance.current.root.innerHTML = value || '';
            }
            if(mode==='delta'){
                quillInstance.current?.setContents(value);
            }
            if(mode==='text'){
                quillInstance.current?.setContents(value);
            }
            localValue.current = value || '';
        }
    }, [value]);

    useEffect(() => {
        initToolBar()
    }, [loadingScript, customTool]);

    useImperativeHandle<QuillEditor.QuillEditorRef, QuillEditor.QuillEditorRef>(ref, () => ({
        insertText: (text: string) => {
            // 1. 获取当前光标/选区信息
            const selection = quillInstance.current?.getSelection();
            // 检查是否有有效光标位置（避免未聚焦编辑器的情况）
            if (selection) {
                const cursorPosition = selection.index;
                // 在光标位置插入文本
                quillInstance.current?.insertText(cursorPosition, text);
                // 将光标移动到插入文本的末尾
                quillInstance.current?.setSelection({index: cursorPosition + text.length, length: 0});
                // 确保编辑器获得焦点
                quillInstance.current?.focus();
            } else {
                // 如果没有光标（编辑器未聚焦），则在内容末尾插入
                quillInstance.current?.insertText(quillInstance.current?.getLength() - 1, text);
                quillInstance.current?.focus();
            }
        },
        getHtmlContent: () => quillInstance.current?.root.innerHTML,
        setHtmlContent: (html) => {
            if (quillInstance.current)
                quillInstance.current.root.innerHTML = html
        },
        getTextContent: () => quillInstance.current?.getText(),
        setTextContent: (text: string) => quillInstance.current?.setText(text),
        getDeltaContent: () => quillInstance.current?.getContents(),
        setDeltaContent: (delta: QuillEditor.QuillDelta) => quillInstance.current?.setContents(delta),
    }));

    return {
        loadingScript,
        loadingMessage,
        containerRef
    }
}

export default useQuillEditor
