import {
    CSSProperties,
    forwardRef,
    Ref,
    useCallback,
    useEffect,
    useImperativeHandle,
    useMemo,
    useRef,
    useState
} from "react";
// @ts-ignore
// import monacoLoader from 'monacoLoader'
import {Spin} from "antd";
import {isNil} from "lodash";
import {FormItemPropsType} from "../../types/commonTypes";
import Icon from '../Icon'
import {getParaValueObj} from "../../request/parameterRequest";
import {loadScriptResource} from "../../utils/domUtils";

export interface CodeEditorProps extends FormItemPropsType {
    height?: string
    readOnly?: boolean
    language?: 'typescript' | 'html'|'json'
}

const LanguageMap = {
    js:'javascript',
    jsx:'javascript',
    ts:'typescript',
    tsx:'typescript',
    sass:'scss'
}

export interface CodeEditorRefType{
    getValue:()=>string
    setValue:(v:string)=>void
}

function CodeEditor({value, onChange, height, readOnly, language}: CodeEditorProps,ref:Ref<CodeEditorRefType>) {

    const instanceRef = useRef<any>()
    const containerRef = useRef<HTMLDivElement>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function init() {
            // @ts-ignore
            if (isNil(window.monaco?.editor)) {
                await loadScriptResource('https://www.lzxll.com/api/file/lib/monacoEditorLoader.js')
                const monacoEditorCDNUrl = await getParaValueObj<string[]>('monacoEditorCDNUrl')
                await new Promise(resolve => {
                    window.require.config({paths: {'vs': monacoEditorCDNUrl?.[0]||'https://lf3-cdn-tos.bytecdntp.com/cdn/expire-1-M/monaco-editor/0.33.0-dev.20220228/min/vs'}});
                    window.require(["vs/editor/editor.main"], () => {
                        resolve(true)
                    })
                })
            }
            // @ts-ignore
            instanceRef.current = window.monaco.editor.create(containerRef.current as HTMLDivElement, {
                value: value,//'async function process(){\n\t\n}',
                automaticLayout: true,
                language: (LanguageMap[language as never] as never) || language || 'typescript',
                // contextmenu: false,
                readOnly: readOnly,
                wordWrap: 'on',
                minimap: {
                    enabled: false // 是否启用预览图
                },
                // theme: theme,
            })
            setTimeout(()=>setLoading(false),10)
            // 监听失焦事件
            // instanceRef.current?.onDidBlurEditorText(() => {
            //     onChange?.(instanceRef.current?.getModel()?.uri.path?.slice(1)||'', instanceRef.current?.getModel()?.getValue() || '')
            // })
        }

        if (containerRef.current) {
            init()
            return () => {
                instanceRef.current?.getModel().dispose()
                instanceRef.current?.dispose()
            }
        }
    }, [language, readOnly])

    const modalValue = useRef('')

    useEffect(()=>{
        instanceRef.current?.onDidChangeModelContent(() => {
            const newValue = instanceRef.current?.getModel()?.getValue() || ''
            if(newValue!==modalValue.current) {
                console.log('监听到编辑器数据变化！',instanceRef.current?.getModel()?.getValue())
                onChange?.(newValue)
                modalValue.current = newValue
            }
        })
        return ()=>{
            instanceRef.current?.onDidChangeModelContent(null)
        }
    },[onChange])

    const latestValue = useRef<string>()

    const updateContent = useCallback((updateValue:string) => {
        if (instanceRef.current?.getModel()) {
            if(!isNil(latestValue.current)){
                updateValue = latestValue.current
                latestValue.current = undefined
            }
            if (updateValue !== (instanceRef.current?.getModel()?.getValue() || '')) {
                instanceRef.current?.getModel()?.setValue(updateValue)
                return true
            }
        }
        return false
    },[])

    useEffect(() => {
        if(!isNil(value||latestValue.current)) {
            updateContent(value)
        }
    }, [value, loading])

    // useEffect(() => {
    //     setTimeout(()=>{
    //         if(!isNil(value||latestValue.current)) {
    //             updateContent(value)
    //         }
    //     })
    // }, [language])


    useImperativeHandle<CodeEditorRefType,CodeEditorRefType>(ref,()=>{
        return {
            getValue:()=>{
                return instanceRef.current?.getModel()?.getValue()
            },
            setValue:(v:string)=>{
                if (!updateContent(v)) {
                    latestValue.current = v
                }
            }
        }
    },[updateContent])



    const [fullScreen, setFullScreen] = useState(false)

    const handleFullScreen = () => {
        setFullScreen(!fullScreen)
        setTimeout(() => {
            instanceRef.current?.layout()
        }, 100)
    }

    const containerStyle = useMemo(() => {
        const style: CSSProperties = {}
        if (fullScreen) {
            Object.assign(style, {
                position: "fixed",
                width: '100%',
                height: '100%',
                left: '0',
                top: '0',
                zIndex: '9999',
                backgroundColor: '#FFFFFF'
            })
        }
        return style
    }, [fullScreen])

    return <Spin spinning={loading} tip={'编辑器加载中'}>
        <div style={{height: height ? height : '60vh', position: 'relative', ...containerStyle}}>
            <Icon name={!fullScreen ? 'fullScreen' : 'fullScreen-shrink'} size={20} onClick={handleFullScreen}
                       style={{position: 'absolute', right: '14px', top: '0px', zIndex: '100'}}
                       title={!fullScreen ? '全屏' : '还原'}/>
            <div style={{height: '100%'}} ref={containerRef}/>
        </div>
    </Spin>

}

export default forwardRef(CodeEditor)
