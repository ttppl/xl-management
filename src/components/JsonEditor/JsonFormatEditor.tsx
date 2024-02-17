import {BaseFormItemPropsType, SelectOptionType} from "../../types/commonTypes";
import useTemplate, {TemplateType} from "./useTemplate";
import {Button, Col, Collapse, Dropdown, Input, InputNumber, Row, Select, Switch} from "antd";
import {BaseJsonType} from "./utils";
import * as React from "react";
import {forwardRef, Ref, useEffect, useImperativeHandle, useMemo, useState} from "react";
import {isArray, isBoolean, isJsonObject, isNotNull, isNull, isNumber, isString} from "../../utils/check";
import CollapsePanel from "antd/es/collapse/CollapsePanel";
import {deleteArrayItem, getParsedJson, getStringifyJson, moveArrayItem, replaceArrayItem} from "../../utils/common";
import styles from './index.module.scss'
import Icon from "../Icon";
import {cloneDeep, uniq} from "lodash";
import MentionInput from "../form/MentionInput";
import TextArea from "antd/es/input/TextArea";

interface JsonFormatEditorPropsType extends BaseFormItemPropsType {
    template?: TemplateType
    showBorder?: boolean
    collapseKey?:string
    activeKey?:string[]
    onActiveKeyChange?:(value:string[])=>void
}

interface DynamicInputPropsType extends BaseFormItemPropsType {
    type: BaseJsonType,
    showBorder?: boolean
}

export interface JsonFormatEditorRefType {
    expandAll: () => void
    collapseAll: () => void
}

const getCollapseKeys = (upperKey:string,val:any)=>{
    if(isJsonObject(val)||isArray(val)) {
        return Object.keys(val).reduce<string[]>((total,key) => {
            const colKey = `${upperKey}-${key}`
            const subValue = val[key as any]
            if(isJsonObject(subValue)||isArray(subValue)){
                total.push(colKey)
                // return [colKey,...getCollapseKeys(colKey,subValue)]
                total.push(...getCollapseKeys(colKey,subValue))
            }
            return total
        },[])
    }
    return []
}

const DynamicInput = ({type, value, onChange, showBorder = true}: DynamicInputPropsType) => {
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
                                         style={{minWidth: '80px'}} className={styles.row}
                                         bordered={showBorder}
        // rows={1}
        autoSize
                                         value={localValue as string}
                                         onBlur={() => handleUpdateValue()}
                                         onPressEnter={() => handleUpdateValue()}
                                         onChange={(e) => setLocalValue(e.target.value)}/>
    if (type === "number") return <InputNumber value={localValue as number}
        // size={"small"}
                                               className={styles.row}
                                               status={(value.toString() !== localValue.toString()) ? 'error' : ''}
                                               onBlur={() => handleUpdateValue()}
                                               onChange={(e) => setLocalValue(e as any)}/>
    if (type === "boolean") return <Switch checked={value as boolean} checkedChildren={'true'}
        // size={"small"}
                                           style={{minWidth: '80px'}} className={styles.row}
                                           unCheckedChildren={'false'}
                                           onChange={(e) => handleUpdateValue(e)}/>
    return <Input value={'不允许编辑'}/>
}

const KeyEditor = ({value = '', onChange, options, showBorder = true}: BaseFormItemPropsType<string> & {
    options?: SelectOptionType[]
    showBorder?: boolean
}) => {
    const [localValue, setLocalValue] = useState<string>(isNotNull(value) ? (value as string) : '')
    useEffect(() => {
        setLocalValue(value)
    }, [value]);
    const handleUpdateValue = (val?: string) => {
        onChange?.(val || localValue)
    }

    const label = options?.find(item=>item.value===localValue)?.label || options?.find(item=>item.value==='')?.label as any

    return <>
        <MentionInput
        // size={"small"}
        value={localValue}
        onChange={setLocalValue}
        // showArrow={showBorder}
        onBlur={(e)=>handleUpdateValue(e as any)}
        bordered={showBorder}
        // filterOption={false}
        onClick={e => e.stopPropagation()}
        style={{maxWidth:'100px'}}
        options={options?.map((item: any) => {
            return {
                label: item.label ? `${item.value}-${item.label}` : item.value,
                value: item.value,
                disabled: localValue===item.value?false:item.disabled
            }
        }).filter(n => !n.disabled)}
        optionLabelProp={'value'}
    />
        {label && <div className={styles.keyLabel} title={label}>{label}</div>}
    </>
}


function JsonFormatEditor({
                              value,
                              onChange,
                              template,
                              showBorder = true,
    collapseKey='init',
    activeKey,
    onActiveKeyChange
                          }: JsonFormatEditorPropsType, ref: Ref<JsonFormatEditorRefType>) {
    const {templateDefaultValue, getSubTemplate, getDefaultValue} = useTemplate(template)

    const handelAddNewItem: React.MouseEventHandler<HTMLElement> = (e) => {
        e.stopPropagation()
        e.preventDefault()
        // onChange?.(templateDefaultValue)
        if (isArray(value)) {
            onChange?.([...value, (templateDefaultValue as any)?.[0] || null])
        } else {
            if(template?.templateDesc['']){
                onChange?.({...value, 'newItem': (templateDefaultValue as any)?.[""] || null})
            }else {
                onChange?.({...value, 'newItem': null})
            }

        }
        /** 展开新加项 */
        setTimeout(()=>{
            handleActiveKeyChange(uniq([...realActiveKey,isArray(value)?value.length.toString():'newItem']))
        })

    }
    const handleValueTypeChange = (val: string) => {
        let defaultValue = null
        if (val === 'string') defaultValue = ''
        if (val === 'number') defaultValue = 0
        if (val === 'boolean') defaultValue = false
        if (val === 'object') defaultValue = {}
        if (val === 'array') defaultValue = []
        onChange?.(defaultValue)
    }

    const [LocalActiveKey, setLocalActiveKey] = useState<string[]>([])

    const realActiveKey = useMemo(()=>{
        return activeKey||LocalActiveKey
    },[LocalActiveKey, activeKey])

    const handleActiveKeyChange = (value:string[])=>{
        setLocalActiveKey(value)
        onActiveKeyChange?.(value)
    }
    

    useImperativeHandle<JsonFormatEditorRefType, JsonFormatEditorRefType>(ref, () => {
        return {
            expandAll: () => {
                handleActiveKeyChange(uniq([...getCollapseKeys(collapseKey,value),collapseKey]) as any)
                

            },
            collapseAll: () => {
                handleActiveKeyChange([])
            }
        }
    }, [collapseKey, handleActiveKeyChange, value])

    const getOperation = (key: string) => {
        const menu = [{
            label: <div onClick={(e) => {
                e.stopPropagation();
                e.preventDefault()
                const newVal = cloneDeep(value)
                if (isJsonObject(value)) {
                    delete newVal[key]
                    onChange?.(newVal)
                } else if (isArray(value)) {
                    onChange?.(deleteArrayItem(newVal, parseFloat(key)))
                }
            }}>删除</div>,
            key: '1'
        }, {
            label: <div onClick={(e) => {
                e.stopPropagation();
                e.preventDefault()
                const newVal = cloneDeep(value)
                newVal[key] = null
                onChange?.(newVal)
            }}>重置类型</div>,
            key: '2'
        }]
        return <Dropdown menu={{items: menu}} trigger={["click"]}>
            <div onClick={e => {
                e.preventDefault();
                e.stopPropagation()
            }}><Icon className={"menu-lines"} style={{cursor: 'pointer'}}/></div>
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
        return <DynamicInput value={value} showBorder={showBorder} onChange={onChange}
                             type={typeof value as BaseJsonType}/>
    }

    const getCollapseTypeLabel = () => {
        if (isArray(value)) {
            if (realActiveKey.includes(collapseKey)) {
                return '['
            } else {
                return '[...]'
            }
        } else {
            if (realActiveKey.includes(collapseKey)) {
                return '{'
            } else {
                return '{...}'
            }
        }
    }

    /** 获取key备选 */
    const getKeyOptions = (): SelectOptionType[] => {
        return isArray(value) ?
            Object.keys(value).map(n => ({label: '', value: n})) :
            Object.keys(template?.template || {}).map(n => n.endsWith('?') ? n.slice(0, -1) : n).map(n => ({
                label: template?.templateDesc?.[n] || template?.templateDesc?.[n + '?'],
                value: n,
                disabled: Object.keys(value||{}).includes(n)
            }))
    }

    const getKey = (key:string,value:any)=>{
        return `${key}-${getStringifyJson(value)}`
    }


    return <Collapse style={{marginBottom: '4px'}} className={styles.collapse} activeKey={realActiveKey}
                     ghost={!showBorder}
                     onChange={(e) => handleActiveKeyChange(e as string[])}>
        <CollapsePanel showArrow={showBorder} key={collapseKey}
                       header={<Row align={"middle"} gutter={10} className={styles.row} wrap={false}>
                           {/*<Col>{isArray(value) ? '[...]' : '{...}'}</Col>*/}
                           <Col>{getCollapseTypeLabel()}</Col>
                           <Col>
                               <Row justify={"start"} align={"middle"} gutter={10}>
                                   <Col><Button size={"small"} onClick={handelAddNewItem}>添加新项</Button></Col>
                               </Row>
                           </Col>
                       </Row>}>
            {Object.keys(value).map((key) => {
                return <Row key={getKey(key,value)} gutter={4} style={{marginBottom: '4px'}} wrap={false}
                            className={(isJsonObject(value[key]) || isArray(value[key])) ? '' : styles.row}>
                    <Col className={styles.row}>
                        <KeyEditor value={key}
                                   options={getKeyOptions()}
                                   showBorder={showBorder}
                                   onChange={async (newKey) => {
                                       if (isArray(value)) {
                                           onChange?.(moveArrayItem(value, parseFloat(key), parseFloat(newKey.toString())))
                                       } else {
                                           if (newKey) {
                                               const obj: any = await getParsedJson(getStringifyJson(value).replace(`"${key}":`, `"${newKey.toString()}":`))
                                               if (isNull(obj[newKey])) {
                                                   obj[newKey] = getDefaultValue(newKey)
                                               }
                                               onChange?.(obj)
                                           }
                                       }
                                   }}/>
                    </Col>
                    <Col>:</Col>
                    <Col>
                        <JsonFormatEditorWithRef 
                                                 value={value[key]}
                                                 collapseKey={`${collapseKey}-${key}`}
                                                 activeKey={realActiveKey}
                                                 onActiveKeyChange={handleActiveKeyChange}
                                                 template={getSubTemplate(key)}
                                                 showBorder={showBorder}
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
            {isArray(value) ? ']' : '}'}
        </CollapsePanel>
    </Collapse>
}

const JsonFormatEditorWithRef = forwardRef(JsonFormatEditor)

export default JsonFormatEditorWithRef
