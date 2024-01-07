import {ReactNode, useEffect, useMemo, useRef, useState} from "react";
import {Button, Drawer, Modal, Row, Space} from "antd";
import EditableTable, {EditableTableColumnType, EditableTableRefType} from "../components/EditableTable";
import {baseParameterRequest, getParaValueObj, ParameterType} from "../request/parameterRequest";
import useTableRequest from "../components/EditableTable/useTableRequest";
import JsonEditor from "../components/JsonEditor";
import {BaseJsonDataType, JsonArrayType, JsonObjectType, Nullable} from "../types/commonTypes";
import {getParsedJson, getStringifyJson} from "../utils/common";
import {showFailMessage, showSuccessMessage} from "../utils/message";

function ParameterList() {

    /** table列 */
    const [columns,setColumns] = useState<EditableTableColumnType<ParameterType>[]>([
        {
            "title": "参数名",
            "dataIndex": "paraKey",
            "width": "10rem",
            "editable": true,
            "inputRules": [
                {
                    "required": true,
                    "message": "参数名称不能为空！"
                }
            ]
        },
        {
            "title": "参数描述",
            "dataIndex": "keyDesc",
            "width": "10rem",
            "editable": true
        },
        {
            "title": "参数类型",
            "dataIndex": "type",
            "inputRules": [
                {
                    "required": true,
                    "message": "参数类型不能为空！"
                }
            ],
            "width": "9rem",
            "inputType": "select",
            "options": "para_types",
            "editable": true
        },
        {
            "title": "参数值",
            "dataIndex": "paraValue",
            "width": "8rem",
            "editable": true,
            "ellipsis": true
        },
        {
            "title": "是否公开",
            "dataIndex": "isPublic",
            "width": "7rem",
            "inputType": "switch",
            "filters": [
                {
                    "text": "公开",
                    "value": "Y"
                },
                {
                    "text": "授权",
                    "value": "N"
                }
            ],
            "editable": true
        },
        {
            "title": "修改权限",
            "dataIndex": "modifyAuthority",
            "width": "6rem",
            "inputType": "select",
            "options": [
                {
                    "label": "管理员",
                    "value": "admin"
                },
                {
                    "label": "用户",
                    "value": "user"
                },
                {
                    "label": "访客",
                    "value": "guest"
                }
            ],
            "filters": [
                {
                    "text": "管理员",
                    "value": "admin"
                },
                {
                    "text": "用户",
                    "value": "user"
                },
                {
                    "text": "访客",
                    "value": "guest"
                }
            ],
            "editable": true
        },
        {
            "title": "参数模板",
            "dataIndex": "paraTemplate",
            "width": "6rem",
            "inputType": "jsonEditor",
            "inputProps": {
                "template": {
                    "template": {},
                    "types": {}
                },
                "textEditor": true,
                "width": "60vw",
                "stringValue": "true"
            },
            "ellipsis": true,
            "editable": true
        },
        {
            "title": "添加时间",
            "dataIndex": "addTime",
            "width": "10rem",
            "ellipsis": true
        },
        {
            "title": "更新时间",
            "dataIndex": "modifyTimestamp",
            "width": "10rem",
            "ellipsis": true
        }
    ])
    /** 获取列配置 */
    // useEffect(()=>{
    //     getParaValueObj<EditableTableColumnType<ParameterType>[]>('parameter_list_column_config').then(res=>{
    //         if(res) {
    //             setColumns(res)
    //         }
    //     })
    // },[])
    const tableRef = useRef<EditableTableRefType>(null)
    const {onGetData,onAddRecord,onModifyRecord,onDeleteRecord} = useTableRequest<ParameterType,'paraKey'>(baseParameterRequest)

    const [modalVisible,setModalVisible] = useState(false)
    const [editingRecord,setEditingRecord] = useState<ParameterType|null>(null)
    const [editingValue,setEditingValue] = useState<Nullable<JsonObjectType>|JsonArrayType|BaseJsonDataType>(null)
    /** 编辑参数值 */
    const handleEditParaValue =(record:ParameterType)=>{
        setEditingRecord(record)
        getParsedJson(record.paraValue).then(res=>{
            setEditingValue(res)
        }).catch(()=>{
            setEditingValue(record.paraValue)
        })
        setModalVisible(true)

    }

    const handleCloseModal = ()=>{
        setEditingRecord(null)
        setEditingValue(null)
        setModalVisible(false)
    }

    const handleSaveParaValue = ()=>{
        /** json值可能未更新，所以用setTimeout延迟执行 */
        setTimeout(()=>{
            baseParameterRequest.modify({
                paraKey:editingRecord?.paraKey||'',
                paraValue:getStringifyJson(editingValue),
            }).then(res=>{
                if(res.success){
                    showSuccessMessage('保存成功！')
                    tableRef.current?.refreshData()
                    handleCloseModal()
                }else {
                    showFailMessage(res.msg||'保存失败！')
                }
            })
        })
    }

    const getOperations = (node:ReactNode,record:ParameterType)=>{
        return<>
            {node}
            <Button onClick={()=>handleEditParaValue(record)}>编辑参数值</Button>
        </>
    }

    return <>
        <EditableTable<ParameterType>
            ref={tableRef}
            id={'parameter-table'}
            primaryKey={'paraKey'}
            columns={columns}
            onGetData={onGetData}
            onAddRecord={onAddRecord}
            onModifyRecord={onModifyRecord}
            onDeleteRecord={onDeleteRecord}
            defaultAddRecord={{}}
            operations={getOperations}
            editModalWidth={'70vw'}
            operationWidth={280}
        />
        <Drawer title={'参数值编辑'} open={modalVisible} width={'70vw'} onClose={handleCloseModal}
                footer={<Row justify={"end"}>
                    <Space>
                        <Button onClick={handleCloseModal}>取消</Button>
                        <Button type={"primary"} onClick={handleSaveParaValue}>确定</Button>
                    </Space>
                </Row>}
        >
            <JsonEditor value={editingValue}
                        template={editingRecord?.paraTemplate?JSON.parse(editingRecord?.paraTemplate||'{}'):undefined}
                        onChange={(value)=>setEditingValue(value)}/>
        </Drawer>
    </>
}


export default ParameterList
