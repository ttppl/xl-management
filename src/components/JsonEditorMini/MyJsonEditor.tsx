import {JsonModelType} from "./useJsonEditor";
import {BaseFormItemPropsType} from "../../types/commonTypes";
import {AutoComplete, Button, Col, Collapse, Dropdown, InputNumber, Row, Select, Switch} from "antd";
import {deleteArrayItem, moveArrayItem, replaceArrayItem} from "../../utils/common";
import {get, isArray, isNil, isUndefined} from "lodash";
import IconLocal from "../IconLocal";
import {JSONSchema4} from "json-schema";
import {getDefaultModelBySchema} from "./utils";
import {useEffect, useRef, useState} from "react";

const TypeOptions = [
    {label:'字符串',value:'string'},
    {label:'数字',value:'number'},
    {label:'布尔',value:'boolean'},
    {label:'对象',value:'object'},
    {label:'数组',value:'array'}
]

interface MyJsonEditorPropsType extends BaseFormItemPropsType<JsonModelType>{
    onDelete?:()=>void
    jsonSchema?:JSONSchema4
    mainSchema?:JSONSchema4
}

function MyJsonEditor({value,onChange,onDelete,jsonSchema,mainSchema}:MyJsonEditorPropsType){
    const [localValue,setLocalValue] = useState<JsonModelType>(value as JsonModelType)
    const timer = useRef<any>()
    useEffect(()=>{
        setLocalValue(value as JsonModelType)
    },[value])
    if(!value){
        return null
    }
    const handleChangeLocalValue = (v:any)=>{
        setLocalValue({...(localValue||{}),value:v} as any)
        if(timer.current){
            clearTimeout(timer.current)
        }
        timer.current = setTimeout(()=>{
            handleChange(v)
            timer.current = undefined
        },1000)
    }

    if(jsonSchema?.$ref){
        Object.assign(jsonSchema,get(mainSchema,jsonSchema.$ref.split('/').slice(1)))
    }

    const handleChange = (v:any)=>{
        if(value.value!==v) {
            onChange?.({...value, value: v})
        }
    }
    const handleTypeChange = (e:string)=>{
        if(e==='template'){
            onChange?.(getDefaultModelBySchema(jsonSchema,mainSchema)||value)
        }else {
            onChange?.({
                ...value,
                type: e as any,
                items: value.items || (e === 'object' || e === 'array' ? [] : undefined),
                value: value.value || (e === 'string' ? '' : undefined)
            })
        }
    }
    if(value.type==='null'){
        const options = [...TypeOptions]
        if(jsonSchema){
            options.unshift({label:'模板默认',value:'template'})
        }
        return <Select placeholder={'选择类型'} options={options} onChange={handleTypeChange}/>
    }


    const getNode = ()=>{
        if(value.type==='string'){
            return <AutoComplete style={{width:'100%'}}
                                 status={value.value!==localValue.value?'error':undefined}
                                 value={localValue.value}
                                 dropdownMatchSelectWidth={false}
                                 options={[{label:'item',value:'item as string'}]||jsonSchema?.enum?.map((item)=>{
                                     return {label:item,value:item as string}
                                 })}
                                 backfill
                                 filterOption={false}
                                 allowClear
                                 onChange={(e)=>handleChangeLocalValue(e)}
                                 onBlur={()=>handleChange(localValue.value)}

            />
        }
        if(value.type==='number'){
            return <InputNumber style={{width:'100%'}} status={value.value!==localValue.value?'error':undefined}
                                value={localValue.value}
                                onChange={(e)=>handleChangeLocalValue(e)}
                                onBlur={()=>handleChange(localValue.value)}
            />
        }
        if(value.type==='boolean'){
            return <Switch  checked={value.value} onChange={(e)=>handleChange(e)}/>
        }
        if(value.type==="object"||value.type==="array"){
            const handleItemChange = (index:number,{key,model}:{key?:string,model?:any})=>{
                if(key&&value.items?.[index]?.type==='null'){
                    model = getDefaultModelBySchema(jsonSchema?.properties?.[key],mainSchema)
                }
                onChange?.({
                    ...value,
                    items:replaceArrayItem(value.items||[],{
                        ...value.items?.[index],
                        key:!isUndefined(key)?key:value.items?.[index].key,
                        ...model
                    },index)
                })
            }

            const handleDeleteItem = (index:number)=>{
                onChange?.({
                    ...value,
                    items:deleteArrayItem(value.items||[],index)
                })
            }
            const handleAddItem = ()=>{
                if(value.type==="array"){
                    onChange?.({
                        ...value,
                        items: [...(value.items || []), getDefaultModelBySchema(isArray(jsonSchema?.items)?jsonSchema?.items[0]:jsonSchema?.items,mainSchema)||{
                            type: "null",
                            key: ''
                        }]
                    })
                }else {
                    onChange?.({
                        ...value,
                        items: [...(value.items || []), {
                            type: "null",
                            key: ''
                        }]
                    })
                }
            }

            const handleMoveItem = (oldIndex:number,newIndex:number)=>{
                onChange?.({
                    ...value,
                    items: moveArrayItem(value.items||[],oldIndex,newIndex)
                })
            }

            const header = <Row align={"middle"} gutter={10}>
                <Col>{value.type}</Col>
            </Row>

            return <Collapse activeKey={value.collapseKey} onChange={(e)=>onChange?.({...value, collapseKey: e})}>
                <Collapse.Panel key={value.type} header={header}>
                    {value.items?.map((item,index)=>{

                        /** 子项json模板 */
                        let subSchema
                        if(value.type==='object'){
                            subSchema = jsonSchema?.properties?.[item.key as any]||jsonSchema?.additionalProperties
                        }else {
                            // @ts-ignore
                            subSchema = jsonSchema?.items?.[0]||jsonSchema?.items
                        }
                        if(subSchema?.$ref){
                            Object.assign(subSchema,get(mainSchema,subSchema.$ref.split('/').slice(1)))
                        }

                        return <Row wrap={false} align={"middle"} style={{marginBottom:'2px'}} gutter={2}>
                            {!isNil(item.key)&&<>
                                <Col flex={'0 0 100px'}>
                                    <AutoComplete value={item.key}
                                                  style={{width:'100%'}}
                                                  dropdownMatchSelectWidth={false}
                                                  options={Object.entries(jsonSchema?.properties||{}).map(([key,schemaValue])=>{
                                                      return {
                                                          label:key+(schemaValue.description?`-${schemaValue.description}`:''),
                                                          value:key,
                                                          disabled:Boolean(value.items?.find(item=>item.key===key))
                                                      }
                                                  })}
                                                  allowClear
                                                  backfill
                                                  filterOption={false}
                                                  onChange={e=>handleItemChange(index,{key:e})}/>
                                    <span style={{position:'absolute',width:'100%',left:2,top:'0px',fontSize:'8px'}}>{jsonSchema?.properties?.[item.key]?.description}</span>
                                </Col>
                                <Col flex={'0 0 10px'} style={{textAlign:'center'}}>:</Col>
                            </>}
                            {value.type==='array'&&<Col flex={'0 0 40px'} style={{textAlign: 'center'}}>
                                <Select value={index}
                                        style={{width:'100%'}}
                                        dropdownMatchSelectWidth={false}
                                        showArrow={false}
                                        options={value.items?.map((item,index)=>({label:index,value:index}))}
                                        onChange={(e)=>{
                                            handleMoveItem(index,e)
                                        }}
                                />
                            </Col>}
                            <Col flex={'1 1 100px'}><MyJsonEditor value={item}
                                                                  jsonSchema={subSchema}
                                                                  mainSchema={mainSchema}
                                                                  onChange={(model)=>handleItemChange(index,{model})}
                                                                  onDelete={()=>handleDeleteItem(index)}/></Col>
                        </Row>
                    })}
                    <Row justify={"end"}><Button onClick={handleAddItem}>添加新项</Button></Row>
                </Collapse.Panel>
            </Collapse>
        }
    }

    const handleResetType = ()=>{
        onChange?.({
            ...value,
            type:'null'
        })
    }

    const menu = [{
        label: <div onClick={onDelete}>删除</div>,
        key: '1'
    }, {
        label: <div onClick={handleResetType}>重置类型</div>,
        key: '2'
    }]
    const operation = <Dropdown menu={{items: menu}} trigger={["click"]}>
        <div onClick={e => {e.preventDefault();e.stopPropagation()}}><IconLocal className={"menu-lines"} style={{cursor: 'pointer'}}/></div>
    </Dropdown>

    return <Row align={"middle"}>
        <Col flex={'1 1 100px'}>
            {getNode()}
        </Col>
        <Col>{operation}</Col>
    </Row>
}

export default MyJsonEditor