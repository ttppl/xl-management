import {
    BaseFormItemPropsType,
    BaseJsonDataType,
    JsonArrayType,
    JsonObjectType,
    Nullable, SelectOptionType
} from "../../types/commonTypes";
import {isArray, isJsonObject, isNotNull, isNull, isString} from "../../utils/check";
import {Button, Col, Drawer, Modal, Row, Select, Space, Tabs} from "antd";
import styles from './index.module.scss'
import TextArea from "antd/es/input/TextArea";
import {getParsedJson, getParsedJsonAsync, getStringifyJson} from "../../utils/common";
import {ChangeEventHandler, useEffect, useRef, useState} from "react";
import {DrawerProps} from "antd/lib/drawer";
import useTemplate, {TemplateType} from "./useTemplate";
import JsonFormatEditor, {JsonFormatEditorRefType} from "./JsonFormatEditor";
import {baseTemplateRequest} from "../../request/templateRequest";


interface JsonEditorPropsType extends BaseFormItemPropsType<Nullable<JsonObjectType | JsonArrayType | BaseJsonDataType>> {
    textEditor?: boolean
    template?: TemplateType|string
}

function JsonEditor({value, onChange, textEditor = true, template:templateOrigin}: JsonEditorPropsType) {

    const [template,setTemplate] = useState<TemplateType|undefined>(undefined)

    const getTemplate = (templateName:string)=>{
        if(!templateName){
            setTemplate(undefined)
        }else {
            baseTemplateRequest.getByUniqueKey(templateName).then(res => {
                if (res.success) {
                    setTemplate({
                        template: getParsedJsonAsync(res.data.template),
                        templateDesc: getParsedJsonAsync(res.data.templateDesc) as any,
                        types: getParsedJsonAsync(res.data.types) || {},
                        typesDesc: (getParsedJsonAsync(res.data.typesDesc) as any) || {}
                    })
                }
            })
        }
    }

    const [templateList,setTemplateList] = useState<SelectOptionType[]>([])

    const getTemplateList = (key:string)=>{
        baseTemplateRequest.getList({key,page:1,pageSize:10}).then(res=>{
            if(res.success){
                setTemplateList(res.data.map(item=>{
                    return {
                        label:item.description,
                        value:item.name
                    }
                }))
            }
        })
    }

    useEffect(()=>{
        getTemplateList('')
    },[])


    useEffect(()=>{
        if(isString((templateOrigin))){
            getTemplate(templateOrigin)
        }else {
            setTemplate(templateOrigin as TemplateType)
        }
    },[templateOrigin])

    const {templateDefaultValue} =  useTemplate(template)
    /** json解释对象 */
    /** text编辑 */
    const [stringValue, setStringValue] = useState(getStringifyJson(value, true) || '')
    const [editing, setEditing] = useState(false)
    const [jsonParseError, setJsonParseError] = useState(false)

    useEffect(()=>{
        setStringValue(getStringifyJson(value,true))
    },[value])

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

    const jsonEditorRef = useRef<JsonFormatEditorRefType>(null)


    // if(isNull(value)){
    //     return <Row justify={"center"}>
    //         <Space>
    //             <Button onClick={() => onChange?.({})}>对象</Button>
    //             <Button onClick={() => onChange?.([])}>数组</Button>
    //
    //         </Space>
    //     </Row>
    // }
    const [showBorder,setShowBorder] = useState(true)

    if (textEditor) {
        return <Tabs className={styles.tab} items={[
            {
                key: 'formatEditor',
                label: '文本格式编辑',
                children: <div>
                    <Row gutter={[10,10]} style={{marginBottom:'10px'}}>
                        <Col><Button onClick={()=>{
                            jsonEditorRef.current?.expandAll()
                            setTimeout(()=>jsonEditorRef.current?.expandAll())
                        }}>展开所有</Button></Col>
                        <Col><Button onClick={()=>jsonEditorRef.current?.collapseAll()}>折叠所有</Button></Col>
                        <Col><Button onClick={()=>setShowBorder(!showBorder)}>{showBorder?'隐藏边框':'显示边框'}</Button></Col>
                        <Col><Button onClick={()=>onChange?.(null)}>重置类型</Button></Col>
                        {isNull(value)&&template&&<Col><Button style={{marginLeft:"10px"}} onClick={handleInitData}>根据模板初始化</Button></Col>}
                        {isNull(templateOrigin)&&<Col><Select placeholder={'选择模板'} options={templateList} showSearch
                                                              allowClear
                                                              filterOption={false}
                                                              dropdownMatchSelectWidth={false}
                                                              onChange={(e)=>getTemplate(e)}
                                                              onSearch={(e)=>getTemplateList(e)}
                        /></Col>}
                    </Row>
                    <Row>
                        <Col flex={1}>
                            <JsonFormatEditor ref={jsonEditorRef} value={value} onChange={onChange}
                                              showBorder={showBorder}
                                              template={template}/>
                        </Col>
                    </Row>
                </div>
            },
            {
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
        }
        ]}>
        </Tabs>
    }
    return <div>出错啦</div>
}

export const FormItemJsonEditor = (props: JsonEditorPropsType & DrawerProps) => {
    const [drawerVisible, setDrawerVisible] = useState(false)
    const [jsonValue,setJsonValue] = useState<Nullable<JsonObjectType | JsonArrayType | BaseJsonDataType>>(null)
    const handleCloseDrawer = () => setDrawerVisible(false)
    useEffect(()=>{
        if(isNotNull(props.value)){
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