import {useMemo, useState} from "react";
import {EditableTablePropsType, OnAddRecordType, OnModifyRecordType} from "./index";
import {Button, Col, Form, Row, Space, Spin} from "antd";
import DynamicInputElement from "./DynamicInputElement";
import {showFailMessage} from "../../utils/message";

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
    const [editModalVisible, setEditModalVisible] = useState(false)
    const handleEditModalClose = () => {
        form.resetFields()
        setEditModalVisible(false)
    }

    const [operationType, setOperationType] = useState<'add' | 'edit'>('add')
    /** loading */
    const [loading,setLoading] = useState(false)

    /** form实例 */
    const [form] = Form.useForm<RecordType>()
    /** 提交事件 */
    const handleSubmit = ()=>{
        if(operationType==='add') {
            if (onAddRecord) {
                form.validateFields().then(values => {
                    setLoading(true)
                    onAddRecord(values).then(res => {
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
                    onModifyRecord(values).then(res => {
                        handleEditModalClose()
                        loadData()
                    }).catch(()=>{
                        console.error(`修改数据【${props.primaryKey}:${(values as any)[props.primaryKey||'id']}】失败！`)
                    }).finally(()=>setLoading(false))
                }).catch(e => {
                    console.error(e)
                })
            }else {
                showFailMessage('修改api未定义！')
            }
        }
    }
    /** 重置事件 */
    const handleReset = ()=>{
        form.resetFields()
    }

    /** 表单元素 */
    const formNode = useMemo(() => {
        const filteredColumns = columns.filter(column=> {
            return operationType === 'add'||(operationType === 'edit' && column.editable)
        })
        return <Form form={form} labelCol={formLabelCol} labelWrap={true}>
            <Spin spinning={loading} />
            {filteredColumns.map((column, ColumnIndex) => {
                if (ColumnIndex % editRowCount === 0) {
                    return <Row gutter={10} key={column.key||column.title?.toString()||ColumnIndex}>
                        {Array.from({length: editRowCount}).map((item, colIndex) => {
                            const column = filteredColumns[ColumnIndex + colIndex]
                            if(column) {
                                return <Col span={24 / editRowCount} key={colIndex}>
                                    <Form.Item name={column.dataIndex as string} label={column.title as string}
                                               rules={column.inputRules}>
                                        <DynamicInputElement type={column.inputType || 'input'}
                                                             inputProps={{options: column.options, ...column.inputProps}}/>
                                    </Form.Item>
                                </Col>
                            }
                        })}
                    </Row>
                }
            })}

        </Form>
    }, [columns,operationType,formLabelCol,editRowCount])

    const footerNode = useMemo(()=>{
        return <Row justify={"end"}>
            <Space>
                <Button onClick={handleEditModalClose}>取消</Button>
                <Button onClick={handleReset}>重置</Button>
                <Button type={"primary"} onClick={handleSubmit}>确定</Button>
            </Space>
        </Row>
    },[handleSubmit])

    return {
        editModalVisible,
        setEditModalVisible,
        handleEditModalClose,
        operationType,
        setOperationType,
        form,
        formNode,
        footerNode
    }
}

export default useTableEditableModal