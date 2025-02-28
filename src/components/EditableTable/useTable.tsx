import {TablePaginationConfig} from "antd/es/table";
import {FilterValue, SorterResult, TableCurrentDataSource} from "antd/lib/table/interface";
import {useCallback, useEffect, useState} from "react";
import {EditableTableColumnType, EditableTablePropsType} from "./index";
import {TableProps} from "antd/lib/table/Table";
import {isArray, isFunction, isString} from "../../utils/check";
import {copyToClipboard, getStringifyJson, replaceArrayItem} from "../../utils/common";
import {showFailMessage} from "../../utils/message";
import {getFilterOptions, getFilterText, getOptionLabel} from "./utils";
import {getSelectOptionsByName} from "../../request/selectOptionRequest";

/** 表格可控筛选参数类型 */
interface TableParamsType<RecordType> {
    pagination: TablePaginationConfig,
    filters?: Record<string, FilterValue | null | string>,
    sorter?: SorterResult<RecordType> | SorterResult<RecordType>[]
    extra?: TableCurrentDataSource<RecordType>
}

const defaultTableParams = {
    pagination: {current: 1, total: 0, pageSize: 10},
    filters: {},
    sorter: [],
}

function useTable<RecordType>(props: EditableTablePropsType<RecordType>) {
    /** 数据源 */
    const [dataSource, setDataSource] = useState<RecordType[]>([])
    /** table数据筛选条件 */
    const [tableParams, setTableParams] = useState<TableParamsType<RecordType>>(defaultTableParams)
    /** loading */
    const [loading, setLoading] = useState(false)
    /** 加载数据 */
    const loadData = useCallback((params?: TableParamsType<RecordType>) => {
        if (props.onGetData) {
            setLoading(true)
            params = params || tableParams
            props.onGetData({
                page: params.pagination.current || 1,
                pageSize: params.pagination.pageSize || 10,
                ...params.filters
            }).then(res => {
                setDataSource(res.data.map((data, index) => {
                    return {...data, key: (data as any)[props.primaryKey || 'id'] || index}
                }))
                setTableParams({
                    ...params,
                    pagination: {...params?.pagination, total: res.total, current: res.current, pageSize: res.pageSize}
                })
            }).finally(() => setLoading(false))
        } else {
            showFailMessage('数据源api未定义！')
        }
    }, [props, tableParams])
    /** table筛选改变 */
    const handleTableChange: TableProps<RecordType>['onChange'] = (pagination, filters, sorter, extra) => {
        const params = {
            pagination,
            filters: {...tableParams.filters, ...filters},
            sorter,
            extra
        }
        setTableParams(params)
        loadData(params)
    }
    /** 重置筛选 */
    const handleResetTableParams = () => {
        setTableParams(defaultTableParams)
        loadData(defaultTableParams)
    }

    /** 列render函数 */
    const getColumnRenderFunction = (column:EditableTableColumnType<RecordType>)=>{
        if(column.render){
            return column.render
        }
        const getText = (v:any)=>{
            if (!column.disabledRenderOptionLabel && ((isArray(column.options) && column.options.length > 0) || (isArray(column.filters) && column.filters.length > 0))) {
                /** 手动转成字符串避免脚本注入 */
                v = getStringifyJson(v || '')
                if (isArray(column.options) && column.options.length > 0) {
                    return getOptionLabel(column.options, v)
                }
                if (isArray(column.filters)) {
                    return getFilterText(column.filters, v)
                }
            }
            return v
        }
        const getNode = (v:any)=>{
            if(column.copyEnable){
                return <span style={{cursor:"pointer"}} onClick={()=>copyToClipboard(v)}>{v}</span>
            }
            return v

        }
        return (v:any) => {
            return getNode(getText(v))
        }

    }

    const getMergeColumns = useCallback(() => {
        return [...(props.columns || []).filter(n => !n.disabled).map(col => {
            const column = {...col}
            column.filteredValue = (tableParams.filters?.[column.dataIndex] as FilterValue) || null
            if (isArray(column.options) && !isArray(column.filters)) {
                column.filters = getFilterOptions(column.options)
            }
            if (!isArray(column.options)) {
                column.options = []
            }
            column.render = getColumnRenderFunction(column)
            return column
        })]
    }, [props.columns, tableParams])

    /** 处理列数据 */
    const [mergeColumns, setMergeColumns] = useState(getMergeColumns())


    /** 查询options参数 */
    useEffect(() => {
        const handleOptions = async () => {
            let newColumns = getMergeColumns()
            for (let i = 0; i < newColumns.length; i++) {
                const col = props.columns[i]
                if (isString(col.options) || isFunction(col.options)) {
                    const res = await (isString(col.options) ? getSelectOptionsByName(col.options) : col.options())
                    newColumns = replaceArrayItem(newColumns,
                        {
                            ...col,
                            options: res,
                            filters: col.filters || getFilterOptions(res),
                            render: getColumnRenderFunction({...col,options:res})
                        }, i)
                }
            }
            setMergeColumns(newColumns)
        }
        handleOptions()
    }, [props.columns?.map(col=>isString(col.options) || isFunction(col.options)).join(',')])

    /** 可控筛选 */
    useEffect(() => {
        setMergeColumns([...mergeColumns.map(column => {
            column.filteredValue = (tableParams.filters?.[column.dataIndex] as FilterValue) || null
            return column
        })])
    }, [tableParams]);


    /** 初始化 */
    useEffect(() => {
        loadData()
    }, [])

    return {
        mergeColumns,
        dataSource,
        loading,
        setLoading,
        tableParams,
        setTableParams,
        handleTableChange,
        handleResetTableParams,
        loadData
    }
}

export default useTable
