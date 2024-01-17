import {BaseFormItemPropsType} from "../../types/commonTypes";
import useTemplate, {TemplateType} from "./useTemplate";
import {Button, Col, Collapse, Dropdown, Input, InputNumber, Row, Select, Switch} from "antd";
import {BaseJsonType} from "./utils";
import * as React from "react";
import {forwardRef, Ref, useEffect, useImperativeHandle, useRef, useState} from "react";
import {isArray, isBoolean, isJsonObject, isNotNull, isNull, isNumber, isString} from "../../utils/check";
import CollapsePanel from "antd/es/collapse/CollapsePanel";
import {getParsedJson, getStringifyJson, moveArrayItem, replaceArrayItem} from "../../utils/common";
import TextArea from "antd/es/input/TextArea";
import styles from './index.module.scss'
import Icon from "../Icon";
import {cloneDeep} from "lodash";

interface JsonFormatEditorPropsType extends BaseFormItemPropsType {
    // keys?: string[]
    // valueTypes?: string[]
    types?: TemplateType['types']
    template?: TemplateType["template"]
}

interface DynamicInputPropsType extends BaseFormItemPropsType {
    type: BaseJsonType
}

export interface JsonFormatEditorRefType {
    expandAll: () => void
    collapseAll: () => void
}

const DynamicInput = ({type, value, onChange}: DynamicInputPropsType) => {
    const [localValue, setLocalValue] = useState(value)
    useEffect(() => {
        setLocalValue(value)
    }, [value])
    const handleUpdateValue = (val?: any) => {
        if (isNotNull(val)) {
            onChange?.(val as any)
        } else {
            onChange?.(localValue)
        }
    }
    if (type === "string") return <TextArea status={(value.toString() !== localValue.toString()) ? 'error' : ''}
                                            // size={"small"}
                                            style={{minWidth: '80px'}}
                                            rows={1} autoSize value={localValue as string}
                                            onBlur={() => handleUpdateValue()}
                                            onChange={(e) => setLocalValue(e.target.value)}/>
    if (type === "number") return <InputNumber value={localValue as number}
                                               // size={"small"}
                                               style={{minWidth: '80px'}}
                                               status={(value.toString() !== localValue.toString()) ? 'error' : ''}
                                               onBlur={() => handleUpdateValue()}
                                               onChange={(e) => setLocalValue(e as any)}/>
    if (type === "boolean") return <Switch checked={value as boolean} checkedChildren={'true'}
                                           // size={"small"}
                                           style={{minWidth: '80px'}}
                                           unCheckedChildren={'false'}
                                           onChange={(e) => handleUpdateValue(e)}/>
    return <Input value={'不允许编辑'}/>
}

const KeyEditor = ({value = '', onChange, options}: BaseFormItemPropsType<string> & {
    options?: (string | number)[]
}) => {
    const [localValue, setLocalValue] = useState<string>(isNotNull(value) ? (value as string) : '')
    useEffect(() => {
        setLocalValue(value)
    }, [value]);
    const handleUpdateValue = (val?:string) => {
        onChange?.(val||localValue)
    }

    return <Select showSearch value={localValue}
                   // size={"small"}
                   onSearch={e => setLocalValue(e)}
                   onClick={e => e.stopPropagation()}
                   style={{width: 'auto',minWidth:'100px'}}
                   options={[{
                       label: localValue,
                       value: localValue
                   }, ...(options || []).filter(n => n !== localValue).map((item: any) => {
                       return {
                           label: item,
                           value: item
                       }
                   })]}
                   status={(value.toString() !== localValue.toString()) ? 'error' : ''}
                   // onChange={e => setLocalValue(e)}
                   onBlur={()=>handleUpdateValue()}
                   onSelect={(e)=>handleUpdateValue(e)}
    />
}


function JsonFormatEditor({
                              value,
                              onChange,
                              template,
                              types
                          }: JsonFormatEditorPropsType, ref: Ref<JsonFormatEditorRefType>) {
    const {templateDefaultValue, getSubTemplate,getDefaultValue} = useTemplate(template ? {
        template: template,
        types: types
    } : undefined)

    const handelAddNewItem: React.MouseEventHandler<HTMLElement> = (e) => {
        e.stopPropagation()
        e.preventDefault()
        // onChange?.(templateDefaultValue)
        if (isArray(value)) {
            onChange?.([...value, (templateDefaultValue as any)?.[0]||null])
        } else {
            onChange?.({...value, 'newItem': null})
        }
    }
    const handleValueTypeChange = (val: string) => {
        let defaultValue = null
        if (val === 'string') defaultValue = ''
        if (val === 'number') defaultValue = 0
        if (val === 'boolean') defaultValue = false
        if (val === 'object') defaultValue = []
        if (val === 'array') defaultValue = []
        onChange?.(defaultValue)
    }

    const [activeKey, setActiveKey] = useState<string | string[]>([])

    const collapseRefs = useRef<Record<string, JsonFormatEditorRefType | null>>({})

    useImperativeHandle<JsonFormatEditorRefType, JsonFormatEditorRefType>(ref, () => {
        return {
            expandAll: () => {
                setActiveKey(['1'])
                Object.keys(collapseRefs.current).map((key: any) => {
                    setTimeout(() => collapseRefs.current?.[key as any]?.expandAll())
                })

            },
            collapseAll: () => {
                setActiveKey([])
                Object.keys(collapseRefs.current).map((key: any) => {
                    setTimeout(() => collapseRefs.current?.[key as any]?.collapseAll())
                })
            }
        }
    }, [collapseRefs])

    const getOperation = (key:string)=>{
        const menu = [{
            label:<div onClick={(e)=>{
                e.stopPropagation();e.preventDefault()
                const newVal = cloneDeep(value)
                delete newVal[key]
                onChange?.(newVal)
            }}>删除</div>,
            key:'1'
        },{
            label:<div onClick={(e)=> {
                e.stopPropagation();e.preventDefault()
                const newVal = cloneDeep(value)
                newVal[key] = null
                onChange?.(newVal)
            }}>重置类型</div>,
            key:'2'
        }]
        return <Dropdown menu={{ items:menu }} trigger={["click"]}>
            <div onClick={e=> {
                e.preventDefault();e.stopPropagation()
            }}><Icon className={"back"} rotate={'-90deg'} style={{cursor:'pointer'}}/></div>
        </Dropdown>
    }


    if (isNull(value)) {
        return <Select options={[{label: '字符串', value: 'string'}, {
                label: '数字',
                value: 'number'
            }, {label: '布尔', value: 'boolean'}, {label: '对象', value: 'object'}, {
                label: '数组',
                value: 'array'
            }]}
                    placeholder={'请选择值类型'}
                    onChange={handleValueTypeChange}
            />
    }

    if (isString(value) || isNumber(value) || isBoolean(value)) {
        return <DynamicInput value={value} onChange={onChange} type={typeof value as BaseJsonType}/>
    }

    const getCollapseTypeLabel = ()=>{
        if(isArray(value)){
            if(activeKey.includes('1')){
                return '['
            }else {
                return '[...]'
            }
        }else {
            if(activeKey.includes('1')){
                return '{'
            }else {
                return '{...}'
            }
        }
    }


    return <Collapse style={{marginBottom: '4px'}} className={styles.collapse} activeKey={activeKey}
                     onChange={(e) => setActiveKey(e)}>
        <CollapsePanel key={1} header={<Row align={"middle"} gutter={10} wrap={false}>
            {/*<Col>{isArray(value) ? '[...]' : '{...}'}</Col>*/}
            <Col>{getCollapseTypeLabel()}</Col>
            <Col><Row justify={"start"} align={"middle"} gutter={10}>
                <Col><Button size={"small"} onClick={handelAddNewItem}>添加</Button></Col>
            </Row></Col>
        </Row>}>
            {Object.keys(value).map((key) => {
                return <Row key={key} gutter={4} style={{marginBottom: '4px'}} wrap={false}>
                    <Col>
                        <KeyEditor value={key}
                                   options={isArray(value) ? Object.keys(value) : Object.keys(template || {}).map(n=>n.endsWith('?')?n.slice(0,-1):n)}
                                   onChange={async (newKey) => {
                                       if (isArray(value)) {
                                           onChange?.(moveArrayItem(value, parseFloat(key), parseFloat(newKey.toString())))
                                       } else {
                                           const obj:any = await getParsedJson(getStringifyJson(value).replace(key, newKey.toString()))
                                           if(isNull(obj[newKey])) {
                                               obj[newKey] = getDefaultValue(newKey)
                                           }
                                           onChange?.(obj)
                                       }
                                   }}/>
                    </Col>
                    <Col>:</Col>
                    <Col>
                        <JsonFormatEditorWithRef ref={(ref) => (collapseRefs.current[key] = ref)}
                                                 value={value[key]}
                                                 template={getSubTemplate(key)}
                                                 types={types}
                                                 onChange={(val) => {
                                                     if (isArray(value)) {
                                                         onChange?.(replaceArrayItem(value, val, parseFloat(key)))
                                                     } else {
                                                         const newVal = {...value}
                                                         newVal[key] = val
                                                         onChange?.(newVal)
                                                     }
                                                 }}/>
                    </Col>
                    <Col>{getOperation(key)}</Col>
                </Row>
            })}
        </CollapsePanel>
    </Collapse>
}

const JsonFormatEditorWithRef = forwardRef(JsonFormatEditor)

export default JsonFormatEditorWithRef