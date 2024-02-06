import useRequest from "../../hooks/useRequest";
import {ApiObjType, ApiRequestParamItemType, ApiType, baseApiRequest} from "../../request/apiRequest";
import {Button, Col, Collapse, Drawer, Form, Modal, Row, Select, Spin} from "antd";
import {useParams} from "react-router-dom";
import {useEffect, useMemo, useState} from "react";
import {showFailMessage} from "../../utils/message";
import JsonEditor from "../../components/JsonEditor";
import {getParsedJsonAsync, getStringifyJson} from "../../utils/common";
import {cloneDeep} from "lodash";
import DynamicInputElement from "../../components/EditableTable/DynamicInputElement";
import axios, {AxiosResponse} from "axios";
import Global from "../../Global";
import MentionInput from "../../components/form/MentionInput";
import EventBus from "../../utils/EventBus";
import {isJsonObject, isString} from "../../utils/check";
import FormItem from "antd/es/form/FormItem";
import TextArea from "antd/es/input/TextArea";

function ApiTest() {

    const params = useParams()

    const [selected, setSelected] = useState<ApiType>()
    const [basePath,setBasePath] = useState(Global.baseUrl)
    const [form] = Form.useForm()
    useEffect(() => {
        if (params.id) {
            baseApiRequest.getById(params.id).then(res => {
                if (res.success) {
                    setSelected(res.data)
                } else {
                    showFailMessage(res.msg)
                }
            })
        }
    }, [params.id])

    const apiObj = useMemo(() => {
        if (selected) {
            const apiTemp: ApiObjType = cloneDeep(selected) as any
            apiTemp.requestParams = getParsedJsonAsync(selected?.requestParams, {})
            return apiTemp
        }
        return null
    }, [selected])

    const requestParams = useMemo(() => {
        if (apiObj?.requestParams) {
            return {
                query: apiObj?.requestParams.query ? Object.keys(apiObj?.requestParams.query).map(key => {
                    return {
                        ...apiObj?.requestParams?.query?.[key as any],
                        name: key
                    }
                }) : [],
                param: apiObj?.requestParams.param ? Object.keys(apiObj?.requestParams.param).map(key => {
                    return {
                        ...apiObj?.requestParams?.param?.[key as any],
                        name: key
                    }
                }) : [],
                body: apiObj?.requestParams.body ? Object.keys(apiObj?.requestParams.body).map(key => {
                    return {
                        ...apiObj?.requestParams?.body?.[key as any],
                        name: key
                    }
                }) : []
            }
        }
    }, [apiObj])

    const {data} = useRequest(baseApiRequest.getList)

    const [modalVisible,setModalVisible] = useState(false)
    const [loading,setLoading] = useState(false)
    const [output,setOutput] = useState<AxiosResponse>()

    const handleTest = () => {
        form.validateFields().then(formData => {
            console.log(formData)
            const url = Object.keys(formData.param).reduce((total, cur) => {
                total = total.replace(`:${cur}`, formData.param[cur])
                return total
            }, apiObj?.requestPath || '')
            const config = axios.create({
                baseURL: basePath,
                timeout: 3 * 1000,
                withCredentials: true,
                method: (apiObj?.requestMethod as any) || 'get',
                // crossDomain: true
            })
            setModalVisible(true)
            setLoading(true)
            config.request({
                url,
                params: apiObj?.requestMethod.toLowerCase()==='get'? formData.query:formData.body
            }).then(res => {
                console.log(res)
                setOutput(res)
            }).catch((e)=>{
                setOutput(e)
            }).finally(()=>{
                setLoading(false)
            })
        })
    }

    return <Form form={form} labelCol={{flex: '100px 0 0'}}>
        <Form.Item label={'接口'}>
            <Select value={selected?.id} onChange={(id) => setSelected(data?.find(item => item.id === id))}
                    options={data?.map(item => ({label: `${item.apiName}（${item.requestPath}）`, value: item.id}))}/>
        </Form.Item>
        <Form.Item label={'请求地址'}>
            <MentionInput value={basePath}
                          onChange={setBasePath}
                          options={[{
                              label: Global.baseUrl,
                              value: Global.baseUrl
                          },
                              {
                                  label: 'http://localhost:5000',
                                  value: 'http://localhost:5000'
                              }]}
            />
        </Form.Item>
        {requestParams && Object.keys(requestParams).map(key => {
            return <>
                {requestParams[key as keyof typeof requestParams].filter(item => item.name).length > 0 && <h3
                    style={{paddingLeft: '12px'}}
                >{key}参数</h3>}
                <Row>
                    {requestParams[key as keyof typeof requestParams].filter(item => item.name).map(item => {
                        return <Col span={12}>
                            <Form.Item
                                label={item.label}
                                name={[key, item.name]}
                                required={item.required}
                                rules={[{required: item.required, message: `"${item.label}"为必输项`}]}
                            >
                                <DynamicInputElement type={item.type || 'input'}/>
                            </Form.Item>
                        </Col>
                    })}
                </Row>
            </>
        })}
        <Row gutter={12} justify={"center"}>
            <Col>
                <Button>重置</Button>
            </Col>
            <Col>
                <Button type={"primary"} onClick={handleTest}>测试</Button>
            </Col>
        </Row>
        <Drawer width={'70vw'} title={'返回参数'} visible={modalVisible} onClose={()=>setModalVisible(false)}>
            <Spin spinning={loading} tip={'请求中'}>
                {isString(output)&&<div>{output}</div>}
                {isJsonObject(output)&&<div>
                    <Collapse defaultActiveKey={[2]}>
                        <Collapse.Panel key={1} header={'header'}>
                            <TextArea value={getStringifyJson(output.headers,true)}/>
                        </Collapse.Panel>
                        <Collapse.Panel key={2} header={'data'}>
                            <TextArea value={getStringifyJson(output.data,true)} autoSize/>
                        </Collapse.Panel>
                    </Collapse>
                </div>}
            </Spin>
        </Drawer>
    </Form>
}

export default ApiTest