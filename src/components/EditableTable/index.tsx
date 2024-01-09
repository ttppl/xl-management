import React, {ChangeEvent, forwardRef, PropsWithChildren, ReactNode, Ref, useImperativeHandle, useMemo} from "react";
import {Button, Drawer, Input, Popconfirm, Space, Table} from "antd";
import {ColumnType} from "antd/es/table";
import {TableProps} from "antd/lib/table/Table";
import useTable from "./useTable";
import useTableEditableModal from "./useTableEditableModal";
import {ColProps} from "antd/lib/grid/col";
import {DynamicInputType} from "./DynamicInputElement";
import {showFailMessage} from "../../utils/message";
import {Rule} from "rc-field-form/lib/interface";
import useMouseRightScroll from "../../hooks/useMouseRightScroll";
import {BaseModifyParamType} from "../../types/requestTypes";
import FormItem from "antd/es/form/FormItem";

/** options配置类型 */
export interface EditableTableOptionsType{
    label:string
    value?:string
    options?:EditableTableOptionsType[]
}

/** table类类型定义 */
export type EditableTableColumnType<RecordType> = ColumnType<RecordType> & {
    dataIndex:keyof RecordType
    /** 是否可编辑 */
    editable?: boolean
    /** 输入框类型 */
    inputType?: DynamicInputType
    inputRules?:Rule[]
    /** 输入框属性 */
    inputProps?:Record<string, any>
    /** 是否超出隐藏 */
    ellipsis?: boolean
    /** 备选项 */
    options?:string|EditableTableOptionsType[]
    /** 是否禁用根据备选项渲染 */
    disabledRenderOptionLabel?:boolean
}

export type OnGetDataType<RecordType> = (page: {
    page: number,
    pageSize: number
}, filter?: any) => Promise<{data:RecordType[],total:number,current:number,pageSize:number}>
export type OnAddRecordType<RecordType> = (param:Partial<RecordType>) => Promise<RecordType|null>
export type OnModifyRecordType<RecordType> = (param:BaseModifyParamType<RecordType,keyof RecordType>) => Promise<RecordType|null>
export type OnDeleteRecordType<RecordType> = (id:string) => Promise<string|null>


/** props类型定义 */
export interface EditableTablePropsType<RecordType> extends TableProps<RecordType> {
    columns: EditableTableColumnType<RecordType>[]
    onGetData?: OnGetDataType<RecordType>,
    onAddRecord?:OnAddRecordType<RecordType>
    onModifyRecord?:OnModifyRecordType<RecordType>
    onDeleteRecord?:OnDeleteRecordType<RecordType>
    /** 编辑时表单每行展示个数 */
    editRowCount?: number,
    /** 主键Id,默认为id */
    primaryKey?:keyof RecordType & string
    /** 编辑窗口宽度，默认50vw */
    editModalWidth?:string
    /** 表单标签宽度，默认{span:8} */
    formLabelCol?:ColProps
    defaultAddRecord?:Partial<RecordType>
    operations?:(node:ReactNode,record:RecordType,index:number)=>ReactNode
    operationWidth?:number
    /** 用于右键滚动，不传则不使用 */
    id?:string
}

export interface EditableTableRefType {
    refreshData:()=>void
}

function EditableTable<RecordType extends Object = any>({
                                                            children,
                                                            editModalWidth='50vw',
                                                            expandable,
                                                            ...props
                                                        }: PropsWithChildren<EditableTablePropsType<RecordType>>,
                                                        ref:Ref<EditableTableRefType>) {

    const {
        mergeColumns,
        dataSource,
        loading,
        setLoading,
        tableParams,
        setTableParams,
        handleTableChange,
        handleResetTableParams,
        loadData
    } = useTable<RecordType>(props)

    const {
        editModalVisible,
        setEditModalVisible,
        handleEditModalClose,
        operationType, setOperationType,
        formNode,
        footerNode,
        form
    } = useTableEditableModal<RecordType>(mergeColumns,props,{
        onAddRecord:props.onAddRecord,
        onModifyRecord:props.onModifyRecord,
        loadData
    })

    useImperativeHandle<EditableTableRefType,EditableTableRefType>(ref,()=>{
        return {
            refreshData:()=>loadData()
        }
    })

    const handleAddRecord = () => {
        setEditModalVisible(true)
        setOperationType('add')
        form.setFieldsValue(props.defaultAddRecord||{} as any)
    }

    const handleEdit = (record:RecordType)=>{
        setEditModalVisible(true)
        setOperationType('edit')
        form.setFieldsValue(record as any)
    }

    const handleDelete = (record:RecordType)=>{
        if(props.onDeleteRecord&&(record as any)[props.primaryKey||'id']){
            setLoading(true)
            props.onDeleteRecord((record as any)[props.primaryKey||'id']).then(res=>{
                loadData()
            }).catch(()=>{
                console.error(`删除数据【${props.primaryKey}:${(record as any)[props.primaryKey||'id']}】失败！`)
            }).finally(()=>setLoading(false))
        }else {
            showFailMessage('删除api未定义！')
        }
    }
    const handleSearchKeyChange = (e:ChangeEvent<HTMLInputElement>)=>{
        setTableParams({
            ...tableParams,
            filters:{...tableParams.filters,key:e.target.value}
        })
    }

    const handleSearch = ()=>{
        loadData({
            ...tableParams,
            pagination:{
                ...tableParams.pagination,
                current:1
            }
        })
    }

    const operationsColumn = useMemo<ColumnType<RecordType>>(()=>{
        return {
            title: '操作',
            key: 'operation',
            fixed: 'right',
            width: props.operationWidth||167,
            render: (value, record, index) => {
                let defaultOperations:ReactNode =<>
                    <Button onClick={()=>handleEdit(record)}>编辑</Button>
                    <Popconfirm
                        title="删除后数据不可恢复！"
                        onConfirm={()=>handleDelete(record)}
                        okText="确定"
                        cancelText="取消"
                    >
                        <Button>删除</Button>
                    </Popconfirm>
                </>

                if(props.operations){
                    defaultOperations = props.operations(defaultOperations, record, index)
                }
                return <Space size={[8, 8]} wrap>{defaultOperations}</Space>
            }
        }
    },[])

    useMouseRightScroll(`#${props.id} .ant-table-content`)

    return <div style={{width: '100%'}}>
        <Space style={{marginBottom: '10px'}}>
            <Button onClick={handleAddRecord}>新增</Button>
            <Button onClick={()=>loadData()}>刷新</Button>
            <FormItem label={'关键字搜索'} style={{margin:0,paddingLeft:'10px'}}>
                <Input value={tableParams.filters?.key as string}
                       onPressEnter={handleSearch}
                       onChange={handleSearchKeyChange}/>
            </FormItem>
            <Button onClick={handleSearch} type={"primary"}>搜索</Button>
            <Button onClick={handleResetTableParams}>重置</Button>
        </Space>
        <Table id={props.id}
               scroll={{x: '100%'}}
               dataSource={dataSource}
               loading={loading}
               pagination={tableParams.pagination}
               columns={[...mergeColumns,operationsColumn]}
               expandable={expandable}
               onChange={handleTableChange}>
            {children}
        </Table>
        <Drawer title={operationType === 'add' ? '新增' : "编辑"}
                placement="right"
                width={editModalWidth}
                onClose={handleEditModalClose}
                open={editModalVisible}
                footer={footerNode}
        >
            {formNode}
        </Drawer>
    </div>
}


export default forwardRef(EditableTable) as <RecordType extends object = any>(
    props: React.PropsWithChildren<EditableTablePropsType<RecordType>> & { ref?: Ref<EditableTableRefType> },
) => React.ReactElement;