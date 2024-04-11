import useJsonEditor from "./useJsonEditor";
import {BaseFormItemPropsType} from "../../types/commonTypes";
import MyJsonEditor from "./MyJsonEditor";
import {Button, Col, Row, Tabs} from "antd";
import {forwardRef, Ref, useEffect, useImperativeHandle, useRef, useState} from "react";
import {getParsedJsonAsync, getStringifyJson} from "../../utils/common";
import {JSONSchema4} from "json-schema";
import {getJsonSchemaByType} from "../../request/utilRequest";
import {baseTemplateRequest} from "../../request/templateRequest";
import styles from "./index.module.scss";
import CodeEditor, {CodeEditorRefType} from "../codeEditor";

export interface JsonEditorMiniPropsType extends BaseFormItemPropsType<string>{
    template?:string
    templateString?:string
}
export interface JsonEditorMiniRefType{
    getJsonString:()=>string
}

function JsonEditorMini({value,onChange,template,templateString}:JsonEditorMiniPropsType,ref:Ref<JsonEditorMiniRefType>){
    const {model,setModel,expandAll,collapseAll,getJsonByModel,getJsonModel} = useJsonEditor({value,onChange,template})
    const [jsonSchema,setJsonSchema] = useState<JSONSchema4>()

    useEffect(()=>{
        if(templateString){
            getJsonSchemaByType({typeString:templateString,name:'Main'}).then(res=>{
                if(res.success){
                    setJsonSchema(getParsedJsonAsync(res.data,undefined))
                }
            })
        }else if(template){
            baseTemplateRequest.getByUniqueKey(template).then(res=>{
                if(res.success){
                    setJsonSchema(getParsedJsonAsync(res.data.jsonSchema,undefined))
                }
            })
        }
    },[template,templateString])

    const [activeKey,setActiveKey] = useState('formatEditor')

    useImperativeHandle<JsonEditorMiniRefType,JsonEditorMiniRefType>(ref,()=>{
        return {
            getJsonString:()=>{
                if(activeKey==='formatEditor') {
                    return getStringifyJson(getJsonByModel(model))
                }
                if(activeKey==='textEditor'){
                    return editorRef.current?.getValue()||''
                }
                return ''
            }
        }
    },[getJsonByModel, model,activeKey])

    const editorRef = useRef<CodeEditorRefType>(null)

    const handleTabChange = (key:string)=>{
        if(key==='textEditor'){
            editorRef.current?.setValue(getStringifyJson(getJsonByModel(model),true))
        }
        if(key==='formatEditor'){
            setModel(getJsonModel(getParsedJsonAsync(editorRef.current?.getValue()||'',editorRef.current?.getValue()||'')))
        }
        setActiveKey(key)
    }





    return <Tabs className={styles.tab} activeKey={activeKey} onChange={handleTabChange} items={[
        {
            key: 'formatEditor',
            label: '格式编辑',
            children: <div>
                <Row gutter={10} style={{marginBottom:'10px'}}>
                    <Col><Button onClick={expandAll}>展开所有</Button></Col>
                    <Col><Button onClick={collapseAll}>折叠所有</Button></Col>
                </Row>
                <MyJsonEditor value={model} onChange={setModel} jsonSchema={jsonSchema} mainSchema={jsonSchema} onDelete={()=>setModel({type:"null"})}/>
            </div>
        },
        {
            key: 'textEditor',
            label: '文本编辑',
            forceRender:true,
            children: <div>
                <CodeEditor value={value} onChange={onChange} language={'json'} ref={editorRef}/>
            </div>
        }
    ]}>
    </Tabs>
}

export default forwardRef(JsonEditorMini)