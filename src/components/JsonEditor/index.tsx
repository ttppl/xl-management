import {
    BaseFormItemPropsType, BaseJsonDataType,
    JsonArrayType,
    JsonObjectType,
    Nullable
} from "../../types/commonTypes";
import {isArray, isBoolean, isJsonObject, isNotNull, isNull, isNumber, isString} from "../../utils/check";
import {Button, Drawer, Modal, Row, Space, Tabs} from "antd";
import styles from './index.module.scss'
import TextArea from "antd/es/input/TextArea";
import {getParsedJson, getStringifyJson} from "../../utils/common";
import {ChangeEventHandler, useEffect, useMemo, useRef, useState} from "react";
import {DrawerProps} from "antd/lib/drawer";
import {BaseJsonType, describeJsonObject, generateJsonObject, isJsonDataType, JsonDDLType} from "./utils";
import JsonDDLEditor from "./JsonDDLEditor";
import useTemplate, {TemplateType} from "./useTemplate";
// // @ts-ignore
// import JsonEditor_ from 'jsoneditor'
// import 'jsoneditor/dist/jsoneditor.css'


interface JsonEditorPropsType extends BaseFormItemPropsType<Nullable<JsonObjectType | JsonArrayType | BaseJsonDataType>> {
    textEditor?: boolean
    template?: TemplateType
}

function JsonEditor({value, onChange, textEditor = true, template}: JsonEditorPropsType) {

    const {templateDefaultValue} =  useTemplate(template)

    /** json解释对象 */
    const [jsonDDL, setJsonDDL] = useState<Nullable<JsonDDLType>>(null)
    /** text编辑 */
    const [stringValue, setStringValue] = useState(getStringifyJson(value, true) || '')
    const [editing, setEditing] = useState(false)
    const [jsonParseError, setJsonParseError] = useState(false)

    // const jsonEditorRef = useRef<HTMLDivElement>(null)
    // const jsonEditorInstance = useRef<any>(null)
    // useEffect(() => {
    //     const options = {
    //         // onChange:()=>{
    //         //     onChange?.(jsonEditorInstance.current.get())
    //         // }
    //     }
    //     jsonEditorInstance.current = new JsonEditor_(jsonEditorRef.current, options)
    //
    //     jsonEditorInstance.current?.set(value)
    //
    //     // get json
    //     // const updatedJson = editor.get()
    // }, []);

    /** 初始化 */
    useEffect(() => {
        if (!editing) {
            setStringValue(getStringifyJson(value, true) || '')
            setJsonParseError(!(isJsonDataType(value)))
            if (value) {
                const ddl = describeJsonObject(value)
                if(getStringifyJson(ddl)!==getStringifyJson(jsonDDL)) {
                    setJsonDDL(ddl)
                }
            }else {
                setJsonDDL(null)
            }
        }
        // jsonEditorInstance.current?.set(value)
    }, [value,editing]);

    const generateJson = ()=>{
        if(jsonDDL) {
            onChange?.(generateJsonObject(jsonDDL))
        }
    }
    useEffect(() => {
        generateJson()
    }, [jsonDDL]);

    const handleJsonStringChange: ChangeEventHandler<HTMLTextAreaElement> = (e) => {
        const jsonStringValue = e.target.value
        setStringValue(jsonStringValue)
        getParsedJson(jsonStringValue).then(res => {
            setJsonParseError(false)
            // setStringValue(getStringifyJson(res, true))
            onChange?.(res)
        }).catch((e) => {
            setJsonParseError(true)
            console.error('json格式化失败！')
        })
    }
    /** json字符串转化为json对象 */
    const parseValue = () => {
        if (!jsonParseError) {
            setStringValue(getStringifyJson(value, true) || '')
        } else {
            if (isArray(value) || isJsonObject(value)) {
                Modal.confirm({
                    title: '提示信息',
                    content: 'json格式化失败，仍要保存吗？',
                    okText: '确定',
                    cancelText: '取消',
                    onOk: () => {
                        onChange?.(stringValue)
                    }
                })
            } else {
                onChange?.(stringValue)
            }
        }
    }

    const handleInitData = ()=>{
        if(templateDefaultValue) {
            onChange?.(templateDefaultValue)
        }
    }



    const getJsonEditor = () => {
        if (isNull(value)) {
            return <Row justify={"center"}>
                <Space>
                    <Button onClick={() => onChange?.({})}>对象</Button>
                    <Button onClick={() => onChange?.([])}>数组</Button>
                    <Button style={{marginLeft:"10px"}} onClick={handleInitData}>根据模板初始化</Button>
                </Space>
            </Row>
        }
        if (isJsonDataType(value) && jsonDDL) {
            return <JsonDDLEditor value={jsonDDL} onChange={(val)=>setJsonDDL(val)} onFocus={() => setEditing(true)}
                                  onDelete={()=> {
                                      setJsonDDL(null)
                                      setStringValue('')
                                  }}
                                  template={template?.template}
                                  types={template?.types}
                                  onBlur={() => {
                                      setEditing(false)
                                      generateJson()
                                  }}/>
        }
        // return <TextArea status={"error"} autoSize value={stringValue}/>
        return <Row align={"middle"} justify={"center"} style={{height: '100px'}}>
            不是json对象,请使用文本编辑
            {(templateDefaultValue||templateDefaultValue===0)&&<Button style={{marginLeft:"10px"}} onClick={handleInitData}>根据模板初始化</Button>}
        </Row>
    }


    if (textEditor) {
        return <Tabs className={styles.tab} items={[{
        //     key: 'jsonEditor',
        //     label: 'jsonEditor',
        //     children:  <div ref={jsonEditorRef}/>
        // },{
            key: 'customJsonEditor',
            label: '格式编辑',
            children: getJsonEditor()
        }, {
            key: 'textEditor',
            label: '文本编辑',
            children: <div>
                <TextArea onFocus={() => setEditing(true)}
                          onBlur={() => {
                              setEditing(false)
                              parseValue()
                          }}
                          status={jsonParseError ? 'error' : ''}
                          autoSize rows={6}
                          value={stringValue} onChange={handleJsonStringChange}/>
            </div>
        }]}>
        </Tabs>
    }
    return getJsonEditor()
}

export const FormItemJsonEditor = (props: JsonEditorPropsType & DrawerProps&{stringValue?:boolean}) => {
    const [drawerVisible, setDrawerVisible] = useState(false)
    const [jsonValue,setJsonValue] = useState<Nullable<JsonObjectType | JsonArrayType | BaseJsonDataType>>(null)
    const handleCloseDrawer = () => setDrawerVisible(false)
    useEffect(()=>{
        if(props.stringValue&&isNotNull(props.value)){
            getParsedJson(props.value as string).then(res=>{
                setJsonValue(res)
            }).catch(()=>{
                setJsonValue(props.value)
            })
        }
    },[props.value])

    const handleChange = (val:Nullable<JsonObjectType | JsonArrayType | BaseJsonDataType>)=>{
        props.onChange?.(getStringifyJson(val))
    }
    return <div>
        <Button onClick={() => setDrawerVisible(true)}>点击编辑</Button>
        <Drawer {...props} title={'JSON编辑'} open={drawerVisible} onClose={handleCloseDrawer}
                footer={<Row justify={"end"}>
                    <Space>
                        <Button type={"primary"} onClick={handleCloseDrawer}>确定</Button>
                    </Space>
                </Row>}>
            <JsonEditor {...props} value={jsonValue} onChange={handleChange}/>
        </Drawer>
    </div>
}

export default JsonEditor