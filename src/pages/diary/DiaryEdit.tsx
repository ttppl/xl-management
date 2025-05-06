import React, {useEffect, useState} from 'react';
import {Button, Col, Form, Input, Row, Select, Spin} from "antd";
import FormItem from "antd/es/form/FormItem";
import {baseDiaryRequest, DiaryModelType} from "../../request/diaryRequest";
import ColumnBooleanSelector from "../../components/form/ColumnBooleanSelector";
import ParaOptionSelect from "../../components/form/ParaOptionSelect";
import {getColSpan} from "../../utils/antdUtil";
import RichTextEditor from "../../components/form/RichTextEditor";
import {useParams} from "react-router-dom";
import {showFailMessage, showSuccessMessage} from "../../utils/message";
import MyDatePicker from "../../components/form/MyDatePicker";
import moment from "moment";
import {getParsedJsonAsync} from "../../utils/common";

const Weeks = [
    {label: '星期一', value: '1'},
    {label: '星期二', value: '2'},
    {label: '星期三', value: '3'},
    {label: '星期四', value: '4'},
    {label: '星期五', value: '5'},
    {label: '星期六', value: '6'},
    {label: '星期日', value: '0'}
]

function DiaryEdit() {
    const [form] = Form.useForm<DiaryModelType&{locationValue:string}>()
    const [loading, setLoading] = useState(false);

    const initialValue = {
        date:moment().format('YYYY-MM-DD'),
        week:new Date().getDay().toString(),
        type:'diary'
    }

    const handleDateChange= (dateString:string)=>{
        const date  =new Date(dateString)
        form.setFieldsValue({
            week:date.getDay().toString()
        })
    }

    const param = useParams()

    useEffect(() => {
        if (param.id) {
            baseDiaryRequest.getById(param.id).then(res => {
                if (res.success) {
                    const location = getParsedJsonAsync<any>(res.data.location,{location:res.data.location})
                    form.setFieldsValue({
                        ...res.data,
                        locationValue:location.location
                    })
                } else {
                    showFailMessage(`ID[${param.id}]对应数据未找到！`)
                }
            })
        }
    }, [form, param.id])

    const handleReset = () => {
        form.resetFields()
    }

    const handleSubmit = () => {
        form.validateFields().then((diary) => {
            const location = getParsedJsonAsync<any>(diary.location,{location:diary.location})
            diary.location = JSON.stringify({...location,location:diary.locationValue})
            setLoading(true)
            if (diary.id) {
                baseDiaryRequest.modify(diary).then(res => {
                    if (res.success) {
                        showSuccessMessage('修改成功！')
                    } else {
                        showFailMessage(res.msg || '修改失败！')
                    }
                }).finally(()=>setLoading(false))
            } else {
                baseDiaryRequest.add(diary).then(res => {
                    if (res.success) {
                        showSuccessMessage('添加成功！')
                        form.setFieldValue(['id'], res.data.model.id)
                    } else {
                        showFailMessage(res.msg || '添加失败！')
                    }
                }).finally(()=>setLoading(false))
            }
        })
    }


    const colSpan = getColSpan(4, 3, 2, 1)
    const firstLabelCol = {flex: '80px 0 0'}

    return <Spin spinning={loading}>
        <Row justify={"space-between"}
             style={{
                 padding: '20px 0',
             }}>
            <Col>
                <h2 style={{marginLeft: '16px'}}>日记编辑</h2>
            </Col>
        </Row>
        <Form form={form} labelCol={{flex: '50px 0 0'}} initialValues={initialValue}>
            <Row gutter={20} wrap={true} justify={"start"}>
                <Col {...colSpan}>
                    <FormItem name={'id'} label={'ID'} labelCol={firstLabelCol}>
                        <Input disabled={true} placeholder={'ID自动生成，不可编辑'}/>
                    </FormItem>
                </Col>
                <Col {...colSpan}>
                    <FormItem name={'title'} label={'标题'} rules={[{required: true, message: '标题不能为空'}]}>
                        <Input placeholder={'请输入标题'}/>
                    </FormItem>
                </Col>
                <Col {...colSpan}>
                    <FormItem name={'date'} label={'日期'} rules={[{required:true,message:'日期不能为空'}]}>
                        <MyDatePicker onChange={handleDateChange}/>
                    </FormItem>
                </Col>
                <Col {...colSpan}>
                    <FormItem name={'week'} label={'星期'} rules={[{required:true,message:'星期不能为空'}]}>
                        <Select options={Weeks} disabled/>
                    </FormItem>
                </Col>
            </Row>
            <Row gutter={20} wrap={true} justify={"start"}>
                <Col {...colSpan}>
                    <FormItem name={'locationValue'} label={'地点'} labelCol={firstLabelCol}>
                        <Input/>
                    </FormItem>
                </Col>
                <Col {...colSpan}>
                    <FormItem name={'weather'} label={'天气'}>
                        <ParaOptionSelect
                            placeholder={'请选择天气'}
                            optionPara={'diary_weather'}/>
                    </FormItem>
                </Col>

                <Col {...colSpan}>
                    <FormItem name={'type'} label={'类型'} rules={[{required:true,message:'类型不能为空'}]}>
                        <ParaOptionSelect
                            placeholder={'请选择类型'}
                            optionPara={'diary_type'}/>
                    </FormItem>
                </Col>
                <Col {...colSpan}>
                    <FormItem name={'isPublish'} label={'是否公开'}  labelCol={{flex: '80px 0 0'}}>
                        <ColumnBooleanSelector/>
                    </FormItem>
                </Col>
            </Row>
            <Row gutter={18} wrap={true}>
                <Col span={24}>
                    <FormItem name={'attachComment'} label={'附加信息'}  labelCol={firstLabelCol}>
                        <Input.TextArea autoSize/>
                    </FormItem>
                </Col>
            </Row>
            <FormItem name={"htmlText"} noStyle={true}>
                <RichTextEditor encrypt={true}/>
            </FormItem>
        </Form>
        <Row gutter={10} justify={"center"} style={{
            padding:'40px 0'
        }}>
            <Col><Button onClick={handleReset}>重置</Button></Col>
            <Col><Button type={"primary"} onClick={handleSubmit} loading={loading}>提交</Button></Col>
        </Row>
    </Spin>
}


export default DiaryEdit
