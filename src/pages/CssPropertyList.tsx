import {baseCssPropertyRequest, CssPropertyType} from "../request/cssPropertyRequest";
import EditableTable from "../components/EditableTable";
import useTableRequest from "../components/EditableTable/useTableRequest";
import useTableConfig from "../hooks/useTableConfig";
import useRequestLocal from "../hooks/useRequestLocal";
import {getParsedJsonAsync, replaceArrayItem} from "../utils/common";
import {useMemo} from "react";
import {baseSelectOptionRequest, SelectOptionType} from "../request/selectOptionRequest";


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

    const {data: floorTypes} = useRequestLocal<[string | number], SelectOptionType>(baseSelectOptionRequest.getByUniqueKey, {
        defaultParams: ['page_floor_types']
    })
    const {data: pageTypes} = useRequestLocal<[string | number], SelectOptionType>(baseSelectOptionRequest.getByUniqueKey, {
        defaultParams: ['page_types']
    })

    const {data: elementTypes} = useRequestLocal<[string | number], SelectOptionType>(baseSelectOptionRequest.getByUniqueKey, {
        defaultParams: ['element_types']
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
                    options: [{
                        label: '页面通用样式',
                        value: 'common-page'
                    },...getParsedJsonAsync(pageTypes?.options, [])]
                }, {
                    label: '楼层样式',
                    options: [{
                        label: '楼层通用样式',
                        value: 'common-floor'
                    },...getParsedJsonAsync(floorTypes?.options, [])]
                }, {
                    label: '元素样式',
                    options: [{
                        label: '元素通用样式',
                        value: 'common-element'
                    },...getParsedJsonAsync(elementTypes?.options, [])]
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
