import {baseCssPropertyRequest, CssPropertyType} from "../request/cssPropertyRequest";
import EditableTable, {EditableTableOptionsType} from "../components/EditableTable";
import useTableRequest from "../components/EditableTable/useTableRequest";
import useTableConfig from "../hooks/useTableConfig";
import FormItem from "antd/es/form/FormItem";
import Input from "antd/es/input/Input";
import {baseParameterRequest, ParameterType} from "../request/parameterRequest";
import useRequest from "../hooks/useRequest";
import {BaseGetListParamType, BaseResultType} from "../types/requestTypes";
import {Select} from "antd";
import {getParsedJsonAsync, replaceArrayItem} from "../utils/common";
import {useMemo} from "react";
import {replace} from "lodash";


function CssPropertyList() {

    /** table配置 */
    const {
        config,
        checkConfigIsValid
    } = useTableConfig<CssPropertyType>({configParaKey: 'cssProperties_list_page_config'})

    const {
        onGetData,
        onAddRecord,
        onModifyRecord,
        onDeleteRecord
    } = useTableRequest<CssPropertyType, 'id'>(baseCssPropertyRequest)

    const {data: floorTypes} = useRequest<[string | number], ParameterType>(baseParameterRequest.getById, {
        defaultParams: ['page_floor_types']
    })
    const {data: pageTypes} = useRequest<[string | number], ParameterType>(baseParameterRequest.getById, {
        defaultParams: ['page_types']
    })

    const columns = useMemo(() => {
        if (config?.columns) {
            return replaceArrayItem(config.columns, {
                ...config.columns.find(item => item.dataIndex === 'type'),
                dataIndex:'type',
                options: [{
                    label: '通用样式',
                    value: 'common'
                }, {
                    label: '页面样式',
                    options: getParsedJsonAsync(pageTypes?.paraValue, [])
                }, {
                    label: '楼层样式',
                    options: getParsedJsonAsync(floorTypes?.paraValue, [])
                }]
            }, 'dataIndex')
        }
        return []
    }, [config?.columns, pageTypes, floorTypes])

    if (!config || checkConfigIsValid()) {
        return checkConfigIsValid() as any
    }


    return <>
        <EditableTable<CssPropertyType>
            onGetData={onGetData}
            onAddRecord={onAddRecord}
            onModifyRecord={onModifyRecord}
            onDeleteRecord={onDeleteRecord}
            defaultAddRecord={{}}
            {...config}
            columns={columns}
            // formNodeConfig={{
            //     type: <FormItem name={'type'} label={'类型'}>
            //         <Select options={}/>
            //     </FormItem>
            // }}
        />
    </>
}


export default CssPropertyList
