import {Button, Col, Collapse, Input, InputNumber, Row, Select, Switch} from "antd";
import CollapsePanel from "antd/es/collapse/CollapsePanel";
import {BaseJsonType, JsonDDLType} from "./utils";
import TextArea from "antd/es/input/TextArea";
import {BaseFormItemPropsType, BaseJsonDataType, Nullable} from "../../types/commonTypes";
import {moveArrayItem, replaceArrayItem} from "../../utils/common";
import Search from "antd/es/input/Search";
import {useEffect, useState} from "react";
import {isNotNull, isNumber} from "../../utils/check";

interface JsonDDLEditorPropsType {
    value: JsonDDLType,
    /** 父级为数组时生效，用于选择子级顺序 */
    parentArrayLength?:number
    onChange?:(value:JsonDDLType)=>void
    onFocus?:()=>void
    onBlur?:()=>void
}

interface DynamicInputPropsType{
    type:BaseJsonType,
    value:BaseJsonDataType,
    onChange:(val:Nullable<BaseJsonDataType>)=>void
    onFocus?:()=>void
    onBlur?:()=>void
}

const getInputElement = ({type, value,onChange,onFocus,onBlur}: DynamicInputPropsType) => {
    if (type === "string") return <TextArea rows={1} autoSize value={value as string} onFocus={onFocus} onBlur={onBlur}
                                            onChange={(e)=>onChange?.(e.target.value)}/>
    if (type === "number") return <InputNumber value={value as number} onFocus={onFocus} onBlur={onBlur}
                                               onChange={(e)=>onChange?.(e)}/>
    if (type === "boolean") return <Switch checked={value as boolean} checkedChildren={'true'} unCheckedChildren={'false'}
                                           onChange={(e)=>onChange?.(e)}/>
}

const KeyEditor = ({value='',onChange,arrayLength}:BaseFormItemPropsType<string|number>&{arrayLength?:number})=>{
    const [localValue,setLocalValue] = useState<string|number>(isNotNull(value)?(value as string):'')
    useEffect(() => {
        if(value||value===0) {
            setLocalValue(value)
        }
    }, [value]);
    const handleUpdateValue = ()=>{
        onChange?.(localValue)
    }
    if((arrayLength||0)>0){
        return <Select value={localValue}
                       onClick={e=>e.stopPropagation()}
                       style={{width:'100%'}}
                       options={Array.from({length:arrayLength||0}).map((item,index)=>{
                           return {
                               label:index,
                               value:index
                           }
                       })}
                       status={(value.toString()!==localValue.toString())?'error':''}
                       onChange={e=>setLocalValue(parseFloat(e.toString()))}
                       onSearch={handleUpdateValue}
                       onBlur={handleUpdateValue}
        />
    }
    return <Input value={localValue}
                   onClick={e=>e.stopPropagation()}
                   status={value!==localValue?'error':''}
                   onChange={e=>setLocalValue(e.target.value)}
                   // enterButton={'确定'}
                   // onSearch={handleUpdateValue}
                   onBlur={handleUpdateValue}
    />
}

const JsonDDLEditor = ({value,parentArrayLength,onChange,onFocus,onBlur}: JsonDDLEditorPropsType) => {

    const addChildren = (type?:BaseJsonType)=>{
        onChange?.({
            ...value,
            children:[...(value.children||[]),{
                type:type||'unknown',
                value:null
            }]
        })
    }

    const handleValueTypeChange = (val:JsonDDLType['type'])=>{
        const nv = {
            ...value,
            type:val
        }
        if(val==='string') nv.value = nv.value||''
        if(val==='number') nv.value = nv.value||0
        if(val==='boolean') nv.value = nv.value||false
        if(val==='object') nv.children = nv.children||[]
        if(val==='array') nv.children = nv.children||[]
        onChange?.(nv)
    }

    if (value.type === "string" || value.type === "number" || value.type === "boolean") {
        return <Row gutter={10} style={{marginBottom:'10px'}} wrap={false}>
            {isNotNull(value.key) && <>
                <Col span={10}>
                    <KeyEditor value={value.key} arrayLength={parentArrayLength} onChange={(e)=>{
                        onChange?.({
                            ...value,
                            key:e as string
                        })
                    }}/>
                </Col>
                <Col>:</Col>
            </>
            }
            <Col flex={1}>
                {getInputElement({type: value.type, value: value.value as BaseJsonDataType,onChange:(val)=>{
                    onChange?.({...value,value:val})
                    },
                onFocus,onBlur})}
            </Col>
        </Row>
    }
    if(value.type==='unknown'){
        return <Row gutter={10} style={{marginBottom:'10px'}} wrap={false}>
            {isNotNull(value.key) && <>
                <Col span={10}>
                    <KeyEditor value={value.key} arrayLength={parentArrayLength} onChange={(e)=>{
                        onChange?.({
                            ...value,
                            key:e as string
                        })
                    }}/>
                </Col>
                <Col>:</Col>
            </>
            }
            <Col flex={1}>
                <Select options={[{label:'字符串',value:'string'},{label:'数字',value:'number'},{label:'布尔',value:'boolean'},{label:'对象',value:'object'},{label:'数组',value:'array'}]}
                        placeholder={'请选择值类型'}
                        onChange={handleValueTypeChange}
                />
            </Col>
        </Row>
    }
    return <Collapse style={{marginBottom:'10px'}}>
        <CollapsePanel key={value.key || ''}
                       header={<Row align={"middle"} gutter={10}>
                           {isNotNull(value.key) && <>
                               <Col>
                                   <KeyEditor value={value.key} arrayLength={parentArrayLength||0} onChange={(e)=>{
                                    onChange?.({
                                        ...value,
                                        key:e as string
                                    })
                                   }}/>
                               </Col>
                               <Col>:</Col>
                           </>
                           }
                           <Col>{value.type}</Col>
                           <Col><Button size={"small"} style={{fontSize:"12px",marginLeft:"10px"}} onClick={(e)=> {
                               e.stopPropagation()
                               addChildren('string')
                           }}>添加新项</Button></Col>
        </Row>}>
            {(value.children as JsonDDLType[]).map((item,index) => {
                return <Row key={item.id}>
                    <Col flex={1}>
                        <JsonDDLEditor value={item} parentArrayLength={value.type==='array'?value.children?.length:undefined} onChange={(val)=>{
                            if(value.type==='array'&&isNotNull(item.key)&&isNotNull(val.key)&&val.key!==item.key){
                                onChange?.({
                                    ...value,
                                    children: moveArrayItem(value.children as JsonDDLType[],item.key as number,val.key as number)
                                })
                            }else {
                                onChange?.({
                                    ...value,
                                    children: replaceArrayItem(value.children as JsonDDLType[], val, index)
                                })
                            }
                        }} onFocus={onFocus} onBlur={onBlur}/>
                    </Col>
                </Row>
            })}
        </CollapsePanel>
    </Collapse>
}
export default JsonDDLEditor