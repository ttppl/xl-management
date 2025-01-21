import React, {
    ChangeEvent,
    forwardRef,
    PropsWithChildren,
    ReactNode,
    Ref,
    useCallback,
    useImperativeHandle,
    useMemo
} from "react";
import {Button, Col, Drawer, Input, Popconfirm, Row, Space, Table} from "antd";
import {ColumnType} from "antd/es/table";
import {TableProps} from "antd/lib/table/Table";
import useTable from "./useTable";
import useTableEditableModal from "./useTableEditableModal";
import {ColProps} from "antd/lib/grid/col";
import {DynamicInputType} from "./DynamicInputElement";
import {showFailMessage} from "../../utils/message";
import {Callbacks, Rule} from "rc-field-form/lib/interface";
import useMouseRightScroll from "../../hooks/useMouseRightScroll";
import {BaseModifyParamType} from "../../types/requestTypes";
import FormItem from "antd/es/form/FormItem";
import {isMobile} from "../../utils/check";
import {OptionsType} from "../../types/commonTypes";
import {FormInstance} from "antd/lib/form/hooks/useForm";
import styles from './index.module.scss'

/** options配置类型 */
export interface EditableTableOptionsType {
    label: string
    value?: string
    options?: EditableTableOptionsType[]
}

/** table类类型定义 */
export type EditableTableColumnType<RecordType> = ColumnType<RecordType> & {
    dataIndex: keyof RecordType
    /** 是否可编辑 */
    editable?: boolean
    /** 输入框类型 */
    inputType?: DynamicInputType
    inputRules?: Rule[]
    /** 输入框属性 */
    inputProps?: Record<string, any>
    /** 是否超出隐藏 */
    ellipsis?: boolean
    /** 备选项 */
    options?: string | OptionsType[]
    /** 是否禁用根据备选项渲染 */
    disabledRenderOptionLabel?: boolean
    /** 禁用 */
    disabled?:boolean
    /** 是否可复制 */
    copyEnable?:boolean
}

export type OnGetDataType<RecordType> = (page: {
    page: number,
    pageSize: number
}, filter?: any) => Promise<{ data: RecordType[], total: number, current: number, pageSize: number }>
export type OnAddRecordType<RecordType> = (param: Partial<RecordType>) => Promise<RecordType | null>
export type OnModifyRecordType<RecordType> = (param: BaseModifyParamType<RecordType, keyof RecordType>) => Promise<RecordType | null>
export type OnDeleteRecordType = (id: string) => Promise<string | null>


/** props类型定义 */
export interface EditableTablePropsType<RecordType> extends TableProps<RecordType> {
    columns: EditableTableColumnType<RecordType>[]
    onGetData?: OnGetDataType<RecordType>,
    onAddRecord?: OnAddRecordType<RecordType>
    onModifyRecord?: OnModifyRecordType<RecordType>
    onDeleteRecord?: OnDeleteRecordType
    /** 编辑时表单每行展示个数 */
    editRowCount?: number,
    /** 主键Id,默认为id */
    primaryKey?: keyof RecordType & string
    /** 编辑窗口宽度，默认50vw */
    editModalWidth?: string
    /** 表单标签宽度，默认{span:8} */
    form?:FormInstance<RecordType>
    formLabelCol?: ColProps
    formConfig?: Array<Array<keyof RecordType & string|''>>
    formNodeConfig?:Partial<Record<keyof RecordType & string, ReactNode>>
    callbacks?:Callbacks<RecordType>
    defaultAddRecord?: Partial<RecordType>
    operations?: (nodes: ReactNode[], record: RecordType, index: number) => ReactNode
    operationWidth?: number
    /** 用于右键滚动，不传则不使用 */
    id?: string
    header?: (nodes: ReactNode[]) => ReactNode
    onEdit?:(type:'add' | 'edit',form?:FormInstance<RecordType>)=>void
}

export interface EditableTableRefType {
    refreshData: () => void
}

function EditableTable<RecordType extends Object = any>({
                                                            children,
                                                            editModalWidth = '70vw',
                                                            expandable,
                                                            header,
                                                            ...props
                                                        }: PropsWithChildren<EditableTablePropsType<RecordType>>,
                                                        ref: Ref<EditableTableRefType>) {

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
        setEditingData
    } = useTableEditableModal<RecordType>(props.columns, props, {
        onAddRecord: props.onAddRecord,
        onModifyRecord: props.onModifyRecord,
        loadData
    })

    useImperativeHandle<EditableTableRefType, EditableTableRefType>(ref, () => {
        return {
            refreshData: () => loadData()
        }
    })

    const handleAddRecord = () => {
        setEditModalVisible(true)
        setOperationType('add')
        setEditingData(props.defaultAddRecord || {} as any)
    }

    const handleEdit = useCallback((record: RecordType) => {
        setEditModalVisible(true)
        setOperationType('edit')
        setEditingData(record as any)
    }, [setEditModalVisible, setEditingData, setOperationType])

    const handleDelete = useCallback((record: RecordType) => {
        if (props.onDeleteRecord && (record as any)[props.primaryKey || 'id']) {
            setLoading(true)
            props.onDeleteRecord((record as any)[props.primaryKey || 'id']).then(() => {
                loadData()
            }).catch(() => {
                console.error(`删除数据【${props.primaryKey}:${(record as any)[props.primaryKey || 'id']}】失败！`)
            }).finally(() => setLoading(false))
        } else {
            showFailMessage('删除api未定义！')
        }
    }, [loadData, props, setLoading])
    const handleSearchKeyChange = (e: ChangeEvent<HTMLInputElement>) => {
        setTableParams({
            ...tableParams,
            filters: {...tableParams.filters, key: e.target.value}
        })
    }

    const handleSearch = () => {
        loadData({
            ...tableParams,
            pagination: {
                ...tableParams.pagination,
                current: 1
            }
        })
    }

    const operationsColumn = useMemo<ColumnType<RecordType>>(() => {
        return {
            title: '操作',
            key: 'operation',
            fixed: isMobile()?false:'right',
            width: props.operationWidth || 167,
            render: (value, record, index) => {
                let defaultOperations: ReactNode[] = [<Button key={'edit'}
                                                              onClick={(e) => {
                                                                  e.stopPropagation()
                                                                  e.preventDefault()
                                                                  handleEdit(record)
                                                              }}>编辑</Button>,
                    <Popconfirm
                        key={'delete'}
                        title="删除后数据不可恢复！"
                        onConfirm={() => handleDelete(record)}
                        okText="确定"
                        cancelText="取消"
                    >
                        <Button>删除</Button>
                    </Popconfirm>]

                if (props.operations) {
                    defaultOperations = props.operations(defaultOperations, record, index) as any
                }else {
                    defaultOperations = defaultOperations.map((item,index)=><span key={index}>{item}</span>)
                }
                return <Space key={value} size={[8, 8]} wrap>{defaultOperations}</Space>
            }
        }
    }, [handleDelete, handleEdit, props])

    useMouseRightScroll(`#${props.id} .ant-table-content`)

    const headerNode = [<Col key={'add'}>
        <Button onClick={handleAddRecord}>新增</Button>
    </Col>,
        <Col key='refresh'>
            <Button onClick={() => loadData()}>刷新</Button>
        </Col>,
        <Col key='search'>
            <FormItem label={'关键字搜索'} style={{margin: 0, paddingLeft: '10px'}}>
                <Input value={tableParams.filters?.key as string}
                       onPressEnter={handleSearch}
                       onChange={handleSearchKeyChange}/>
            </FormItem>
        </Col>,
        <Col key='searchButton'>
            <Button onClick={handleSearch} type={"primary"}>搜索</Button>
        </Col>,
        <Col key='reset'>
            <Button onClick={handleResetTableParams}>重置</Button>
        </Col>]

    return <div style={{width: '100%'}}>
        <Row style={{marginBottom: '10px'}} gutter={[10, 10]}>
            {header ? header(headerNode) : headerNode}
        </Row>
        <Table {...props} id={props.id}
               className={styles.table}
               scroll={{x: '100%'}}
               dataSource={dataSource}
               loading={loading}
               pagination={tableParams.pagination}
               columns={[...mergeColumns, operationsColumn]}
               expandable={expandable}
               onRow={(data)=>((data as any).disabled==='Y'?{style:{color:'#fa4545'}}:{})}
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

const EditableTableWithRef = forwardRef(EditableTable) as <RecordType extends object = any>(
    props: React.PropsWithChildren<EditableTablePropsType<RecordType>> & { ref?: Ref<EditableTableRefType|undefined> },
) => React.ReactElement;
export default EditableTableWithRef
