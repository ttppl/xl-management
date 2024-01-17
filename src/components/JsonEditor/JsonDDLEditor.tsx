import {Button, Col, Collapse, Dropdown, Input, InputNumber, Row, Select, Switch} from "antd";
import CollapsePanel from "antd/es/collapse/CollapsePanel";
import {BaseJsonType, describeJsonObject, generateJsonObject, JsonDDLType} from "./utils";
import TextArea from "antd/es/input/TextArea";
import {BaseFormItemPropsType, BaseJsonDataType, Nullable} from "../../types/commonTypes";
import {deleteArrayItem, getArray1NotContainingArray2, moveArrayItem, replaceArrayItem} from "../../utils/common";
import {useEffect, useState} from "react";
import {isArray, isJsonObject, isNotNull, isString} from "../../utils/check";
import useTemplate, {getTemplateDefaultValue, TemplateType} from "./useTemplate";
import {DefaultOptionType} from "rc-select/lib/Select";
import Icon from "../Icon";

interface JsonDDLEditorPropsType {
    value: JsonDDLType,
    /** 父级为数组时生效，用于选择子级顺序 */
    parentArrayLength?: number
    onChange?: (value: JsonDDLType) => void
    onFocus?: () => void
    onBlur?: () => void
    template?: TemplateType["template"]
    types?: TemplateType["types"]
    typeOptions?: DefaultOptionType[]
    onDelete?:(val:JsonDDLType)=>void
}

interface DynamicInputPropsType {
    type: BaseJsonType,
    value: BaseJsonDataType,
    onChange: (val: Nullable<BaseJsonDataType>) => void
    onFocus?: () => void
    onBlur?: () => void
}

const getInputElement = ({type, value, onChange, onFocus, onBlur}: DynamicInputPropsType) => {
    if (type === "string") return <TextArea rows={1} autoSize value={value as string} onFocus={onFocus} onBlur={onBlur}
                                            onChange={(e) => onChange?.(e.target.value)}/>
    if (type === "number") return <InputNumber value={value as number} onFocus={onFocus} onBlur={onBlur}
                                               onChange={(e) => onChange?.(e)}/>
    if (type === "boolean") return <Switch checked={value as boolean} checkedChildren={'true'}
                                           unCheckedChildren={'false'}
                                           onChange={(e) => onChange?.(e)}/>
}

const KeyEditor = ({value = '', onChange, arrayLength}: BaseFormItemPropsType<string | number> & {
    arrayLength?: number
}) => {
    const [localValue, setLocalValue] = useState<string | number>(isNotNull(value) ? (value as string) : '')
    useEffect(() => {
        if (value || value === 0) {
            setLocalValue(value)
        }
    }, [value]);
    const handleUpdateValue = () => {
        onChange?.(localValue)
    }
    if ((arrayLength || 0) > 0) {
        return <Select value={localValue}
                       onClick={e => e.stopPropagation()}
                       style={{width: '100%'}}
                       options={Array.from({length: arrayLength || 0}).map((item, index) => {
                           return {
                               label: index,
                               value: index
                           }
                       })}
                       status={(value.toString() !== localValue.toString()) ? 'error' : ''}
                       onChange={e => setLocalValue(parseFloat(e.toString()))}
                       onSearch={handleUpdateValue}
                       onBlur={handleUpdateValue}
        />
    }
    return <Input value={localValue}
                  onClick={e => e.stopPropagation()}
                  status={value !== localValue ? 'error' : ''}
                  onChange={e => setLocalValue(e.target.value)}
        // enterButton={'确定'}
        // onSearch={handleUpdateValue}
                  onBlur={handleUpdateValue}
    />
}

const JsonDDLEditor = ({
                           value,
                           parentArrayLength,
                           onChange,
                           onFocus,
                           onBlur,
                           template,
                           types,
                           typeOptions,
                           onDelete,
                       }: JsonDDLEditorPropsType) => {
    return <div>11</div>

    // const {templateDefaultValue,getSubTemplate} = useTemplate(template ? {template: template, types} : undefined)
    //
    //
    // const addChildren = (template?: TemplateType["template"]) => {
    //     if(template){
    //         if(isArray(template)){
    //             onChange?.({
    //                 ...value,
    //                 children: [...(value.children || []), describeJsonObject(getTemplateDefaultValue(template[0],types))]
    //             })
    //             return
    //         }
    //         if(isJsonObject(template)){
    //             const valObj = generateJsonObject(value)
    //             const key = getArray1NotContainingArray2(Object.keys(template),Object.keys(valObj)).sort((a,b)=>{
    //                 const isAQuestionMark = a.endsWith('?');
    //                 const isBQuestionMark = b.endsWith('?');
    //
    //                 if (isAQuestionMark && !isBQuestionMark) {
    //                     return 1;
    //                 } else if (!isAQuestionMark && isBQuestionMark) {
    //                     return -1;
    //                 } else {
    //                     // 如果两个字符串都以 '?' 结尾或都不以 '?' 结尾，按默认顺序排序
    //                     return a.localeCompare(b);
    //                 }
    //             })[0]
    //             if(key) {
    //                 const realType = template[key] as any || 'unknown'
    //                 const realValue = getTemplateDefaultValue(realType, types)
    //                 onChange?.({
    //                     ...value,
    //                     children: [...(value.children || []), {...describeJsonObject(realValue), key:key.endsWith('?')?key.slice(0,-1):key}]
    //                 })
    //                 return
    //             }
    //         }
    //         if(isString(template)&&types){
    //              addChildren(types[template])
    //             return
    //         }
    //     }
    //     onChange?.({
    //         ...value,
    //         children: [...(value.children || []), {
    //             key:'',
    //             type:'unknown',
    //             value: null
    //         }]
    //     })
    // }
    //
    // const getAddChildrenNode = () => {
    //     return <Button size={"small"} style={{fontSize: "12px"}} onClick={(e) => {
    //         e.stopPropagation()
    //         e.preventDefault()
    //         addChildren(template)
    //     }}>添加新项</Button>
    // }
    //
    // const handleValueTypeChange = (val: JsonDDLType['type']) => {
    //     const nv = {
    //         ...value,
    //         type: val
    //     }
    //     if (val === 'string') nv.value = nv.value || ''
    //     if (val === 'number') nv.value = nv.value || 0
    //     if (val === 'boolean') nv.value = nv.value || false
    //     if (val === 'object') nv.children = nv.children || []
    //     if (val === 'array') nv.children = nv.children || []
    //     onChange?.(nv)
    // }
    //
    // const getOperation = ()=>{
    //     const menu = [{
    //         label:<div onClick={(e)=>{
    //             e.stopPropagation();e.preventDefault()
    //             onDelete?.(value)
    //         }}>删除</div>,
    //         key:'1'
    //     },{
    //         label:<div onClick={(e)=> {
    //             e.stopPropagation();e.preventDefault()
    //             onChange?.({...value, type: 'unknown', value: null})
    //         }}>重置类型</div>,
    //         key:'2'
    //     }]
    //     return <Dropdown menu={{ items:menu }} trigger={["click"]}>
    //         <div onClick={e=> {
    //             e.preventDefault();e.stopPropagation()
    //         }}><Icon className={"back"} rotate={'-90deg'} style={{cursor:'pointer'}}/></div>
    //     </Dropdown>
    // }
    //
    // if (value.type === "string" || value.type === "number" || value.type === "boolean") {
    //     return <Row gutter={10} style={{marginBottom: '10px'}} wrap={false}>
    //         {isNotNull(value.key) && <>
    //             <Col span={10}>
    //                 <KeyEditor value={value.key} arrayLength={parentArrayLength} onChange={(e) => {
    //                     onChange?.({
    //                         ...value,
    //                         key: e as string
    //                     })
    //                 }}/>
    //             </Col>
    //             <Col>:</Col>
    //         </>
    //         }
    //         <Col flex={1}>
    //             {getInputElement({
    //                 type: value.type, value: value.value as BaseJsonDataType, onChange: (val) => {
    //                     onChange?.({...value, value: val})
    //                 },
    //                 onFocus, onBlur
    //             })}
    //         </Col>
    //         <Col>{getOperation()}</Col>
    //     </Row>
    // }
    // if (value.type === 'unknown') {
    //     return <Row gutter={10} style={{marginBottom: '10px'}} wrap={false}>
    //         {isNotNull(value.key) && <>
    //             <Col span={10}>
    //                 <KeyEditor value={value.key} arrayLength={parentArrayLength} onChange={(e) => {
    //                     onChange?.({
    //                         ...value,
    //                         key: e as string
    //                     })
    //                 }}/>
    //             </Col>
    //             <Col>:</Col>
    //         </>
    //         }
    //         <Col flex={1}>
    //             <Select options={typeOptions || [{label: '字符串', value: 'string'}, {
    //                 label: '数字',
    //                 value: 'number'
    //             }, {label: '布尔', value: 'boolean'}, {label: '对象', value: 'object'}, {
    //                 label: '数组',
    //                 value: 'array'
    //             }]}
    //                     placeholder={'请选择值类型'}
    //                     onChange={handleValueTypeChange}
    //             />
    //         </Col>
    //     </Row>
    // }
    // return <Collapse style={{marginBottom: '10px'}}>
    //     <CollapsePanel key={value.key || ''}
    //                    header={<Row align={"middle"} gutter={10} wrap={false}>
    //                        {isNotNull(value.key) && <>
    //                            <Col flex={1}>
    //                                <KeyEditor value={value.key} arrayLength={parentArrayLength || 0} onChange={(e) => {
    //                                    onChange?.({
    //                                        ...value,
    //                                        key: e as string
    //                                    })
    //                                }}/>
    //                            </Col>
    //                            <Col>:</Col>
    //                        </>
    //                        }
    //                        <Col>{value.type}</Col>
    //                        <Col flex={1}><Row justify={"end"} align={"middle"} gutter={10}>
    //                            <Col>{getAddChildrenNode()}</Col>
    //                            <Col>{getOperation()}</Col>
    //                        </Row></Col>
    //                    </Row>}>
    //         {(value.children as JsonDDLType[]).map((item, index) => {
    //             return <Row key={index}>
    //                 {/*{JSON.stringify(template)}*/}
    //                 <Col flex={1}>
    //                     <JsonDDLEditor value={item}
    //                                    template={getSubTemplate(item.key?.toString())}
    //                                    types={types}
    //                                    onDelete={(val)=>onChange?.({
    //                                        ...value,
    //                                        children: deleteArrayItem(value.children as JsonDDLType[], index)
    //                                    })}
    //                                    parentArrayLength={value.type === 'array' ? value.children?.length : undefined}
    //                                    onChange={(val) => {
    //                                        if (value.type === 'array' && isNotNull(item.key) && isNotNull(val.key) && val.key !== item.key) {
    //                                            onChange?.({
    //                                                ...value,
    //                                                children: moveArrayItem(value.children as JsonDDLType[], item.key as number, val.key as number)
    //                                            })
    //                                        } else {
    //                                            onChange?.({
    //                                                ...value,
    //                                                children: replaceArrayItem(value.children as JsonDDLType[], val, index)
    //                                            })
    //                                        }
    //                                    }} onFocus={onFocus} onBlur={onBlur}/>
    //                 </Col>
    //             </Row>
    //         })}
    //     </CollapsePanel>
    // </Collapse>
}
export default JsonDDLEditor