import {useCallback, useEffect, useMemo, useState} from "react";
import {EditableTablePropsType, OnAddRecordType, OnModifyRecordType} from "./index";
import {Button, Col, Form, Row, Space, Spin} from "antd";
import DynamicInputElement from "./DynamicInputElement";
import {showFailMessage} from "../../utils/message";
import {Nullable} from "../../types/commonTypes";
import {isArray, isJsonObject, isString} from "../../utils/check";

interface SubmitOperationType<RecordType>{
    onAddRecord?:OnAddRecordType<RecordType>
    onModifyRecord?:OnModifyRecordType<RecordType>
    loadData:()=>void
}

function useTableEditableModal<RecordType>(columns:EditableTablePropsType<RecordType>['columns'],
                                           {
                                               editRowCount = 2,
                                               formLabelCol = {span: 8},
                                               ...props
                                           }: EditableTablePropsType<RecordType>,
                                           {
                                               onAddRecord,
                                               onModifyRecord,
                                               loadData,
                                           }:SubmitOperationType<RecordType>) {
    const primaryKey = props.primaryKey||'id'
    const [editModalVisible, setEditModalVisible] = useState(false)

    const [editingData,setEditingData] = useState<Nullable<RecordType>>(null)

    /** form实例 */
    const [localForm] = Form.useForm<RecordType>()
    const form = props.form||localForm


    const [operationType, setOperationType] = useState<'add' | 'edit'>('add')
    /** loading */
    const [loading,setLoading] = useState(false)

    useEffect(()=>{
        if(editModalVisible&&editingData) {
            form.setFieldsValue(editingData)
        }
        if(editModalVisible){
            props.onEdit?.(operationType,form)
        }
    },[editModalVisible, editingData, form, operationType, props])

    const handleEditModalClose = useCallback(() => {
        // form.resetFields() // resetFields会导致组件unmount
        form.setFieldsValue({} as any)
        setEditModalVisible(false)
    },[form])



    /** 提交事件 */
    const handleSubmit = useCallback(()=>{
        if(operationType==='add') {
            if (onAddRecord) {
                form.validateFields().then(values => {
                    setLoading(true)
                    onAddRecord(values).then(() => {
                        handleEditModalClose()
                        loadData()
                    }).catch(()=>{
                        console.error(`新增数据【${JSON.stringify(values)}】失败！`)
                    }).finally(()=>setLoading(false))
                }).catch(e => {
                    console.error(e)
                })
            } else {
                showFailMessage('新增api未定义！')
            }
        }else {
            if(onModifyRecord){
                form.validateFields().then(values => {
                    setLoading(true)
                    // @ts-ignore
                    if(values[primaryKey] !==editingData[primaryKey]){
                        // @ts-ignore
                        values[`${primaryKey}New`] = values[primaryKey]
                        // @ts-ignore
                        values[primaryKey] = editingData[primaryKey]
                    }
                    onModifyRecord(values).then(() => {
                        handleEditModalClose()
                        loadData()
                    }).catch(()=>{
                        console.error(`修改数据【${primaryKey}:${(values as any)[primaryKey]}】失败！`)
                    }).finally(()=>setLoading(false))
                }).catch(e => {
                    console.error(e)
                })
            }else {
                showFailMessage('修改api未定义！')
            }
        }
    },[editingData, form, handleEditModalClose, loadData, onAddRecord, onModifyRecord, operationType, primaryKey])
    /** 重置事件 */
    const handleReset = useCallback(()=>{
        form.resetFields()
    },[form])

    /** 表单元素 */
    const formNode = useMemo(() => {
        const getFormItems = ()=>{
            if(props.formConfig){
                if(isArray(props.formConfig)) {
                    return props.formConfig.map((row, index) => {
                        return <Row gutter={10} key={index}>
                            {row.map((item, colIndex) => {
                                if (isString(item)) {
                                    const column = columns.find(col => col.dataIndex === item)
                                    if (!column) {
                                        return null
                                    }
                                    if(isJsonObject(props.formNodeConfig)&&props.formNodeConfig[column.dataIndex as any]){
                                        return <Col span={24 / row.length} key={colIndex}>
                                            {props.formNodeConfig[column.dataIndex as any]}
                                        </Col>
                                    }
                                    return <Col span={24 / row.length} key={colIndex}>
                                        <Form.Item name={column.dataIndex as string} label={column.title as string}
                                                   rules={column.inputRules}>
                                            <DynamicInputElement type={column.inputType || 'input'}
                                                                 inputProps={{options: column.options, ...column.inputProps}}/>
                                        </Form.Item>
                                    </Col>
                                }
                                return <Col span={24 / row.length} key={colIndex}>{item}</Col>
                            })}
                        </Row>
                    })
                }
            }
            const filteredColumns = columns.filter(column=> {
                return operationType === 'add'||(operationType === 'edit' && column.editable)
            })
            return filteredColumns.map((column, ColumnIndex) => {
                    if (ColumnIndex % editRowCount === 0) {
                        return <Row gutter={10} key={column.key||column.title?.toString()||ColumnIndex}>
                            {Array.from({length: editRowCount}).map((item, colIndex) => {
                                const column = filteredColumns[ColumnIndex + colIndex]
                                if(column) {
                                    if(isJsonObject(props.formNodeConfig)&&props.formNodeConfig[column.dataIndex as any]){
                                        return <Col span={24 / editRowCount} key={colIndex}>
                                            {props.formNodeConfig[column.dataIndex as any]}
                                        </Col>
                                    }
                                    return <Col span={24 / editRowCount} key={colIndex}>
                                        <Form.Item name={column.dataIndex as string} label={column.title as string}
                                                   rules={column.inputRules}>
                                            <DynamicInputElement type={column.inputType || 'input'}
                                                                 inputProps={{options: column.options, ...column.inputProps}}/>
                                        </Form.Item>
                                    </Col>
                                }
                                return null
                            })}
                        </Row>
                    }
                    return null
                })
        }
        return <Form form={form} labelCol={formLabelCol} labelWrap={true} {...props.callbacks}>
            <Spin spinning={loading} />
            {getFormItems()}
        </Form>
    }, [form, formLabelCol, props.callbacks, props.formConfig, props.formNodeConfig, loading, columns, operationType, editRowCount])

    const footerNode = useMemo(()=>{
        return <Row justify={"end"}>
            <Space>
                <Button onClick={handleEditModalClose}>取消</Button>
                <Button onClick={handleReset}>重置</Button>
                <Button type={"primary"} onClick={handleSubmit}>确定</Button>
            </Space>
        </Row>
    },[handleEditModalClose, handleReset, handleSubmit])

    return {
        editModalVisible,
        setEditModalVisible,
        handleEditModalClose,
        operationType,
        setOperationType,
        setEditingData,
        formNode,
        footerNode
    }
}

export default useTableEditableModal
