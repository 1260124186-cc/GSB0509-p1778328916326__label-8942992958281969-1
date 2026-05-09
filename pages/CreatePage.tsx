import React, { useState, useEffect } from 'react';
import { Form, Input, Select, DatePicker, TimePicker, Button, Radio, InputNumber, Card, Steps, Row, Col, Spin } from 'antd';
// Fix for react-router-dom useNavigate and useParams export errors
import * as RouterDOM from 'react-router-dom';
const { useNavigate, useParams } = RouterDOM as any;
import { useAppContext } from '../context/AppContext.tsx';
import { createNeed, getNeedById, updateNeed } from '../services/mockData.ts';
import { StudyType, LocationType } from '../types.ts';
import { MOCK_COURSES } from '../constants.tsx';
import { 
  LeftOutlined, 
  SaveOutlined, 
  SendOutlined, 
  ClockCircleOutlined, 
  EnvironmentOutlined, 
  InfoCircleOutlined,
  AppstoreOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;

// Fix for Card signature error
const AntdCard = Card as any;

const CreatePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;
  const navigate = useNavigate();
  const { showToast, currentUser } = useAppContext();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(isEditMode);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (isEditMode) {
      loadInitialData();
    }
  }, [id, currentUser]);

  const loadInitialData = async () => {
    if (!id) return;
    setPageLoading(true);
    try {
      const data = await getNeedById(id);
      if (data) {
        // 增加对 currentUser 的检查，避免初始化时为 null
        if (currentUser && data.creatorId !== currentUser.id) {
          showToast('您没有权限编辑此需求', 'error');
          navigate('/needs');
          return;
        }
        
        const dateObj = dayjs(data.date);
        form.setFieldsValue({
          ...data,
          date: dateObj.isValid() ? dateObj : dayjs(),
          startTime: data.startTime ? dayjs(`${data.date} ${data.startTime}`, 'YYYY-MM-DD HH:mm') : null,
          endTime: data.endTime ? dayjs(`${data.date} ${data.endTime}`, 'YYYY-MM-DD HH:mm') : null,
        });
      } else {
        showToast('未找到该需求', 'error');
        navigate('/needs');
      }
    } catch (err) {
      console.error('Data loading error:', err);
      showToast('数据加载失败', 'error');
    } finally {
      setPageLoading(false);
    }
  };

  const onFinish = async (values: any) => {
    if (!currentUser) {
      showToast('登录状态失效，请重新登录', 'error');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        ...values,
        date: values.date && dayjs.isDayjs(values.date) ? values.date.format('YYYY-MM-DD') : values.date,
        startTime: values.startTime && dayjs.isDayjs(values.startTime) ? values.startTime.format('HH:mm') : values.startTime,
        endTime: values.endTime && dayjs.isDayjs(values.endTime) ? values.endTime.format('HH:mm') : values.endTime,
      };

      if (isEditMode) {
        await updateNeed(id!, payload);
        showToast('需求更新成功！', 'success');
        navigate(`/needs/${id}`);
      } else {
        const payloadWithCreator = {
          ...payload,
          creatorId: currentUser.id,
          creatorName: currentUser.name,
          creatorAvatar: currentUser.avatar,
        };
        const result = await createNeed(payloadWithCreator);
        showToast('需求发布成功！', 'success');
        navigate(`/needs/${result.id}`);
      }
    } catch (error) {
      console.error('Submit Error:', error);
      showToast(isEditMode ? '更新失败，请检查输入项' : '发布失败，请检查输入项', 'error');
    } finally {
      setLoading(false);
    }
  };

  const saveDraft = () => {
    showToast('草稿已保存到本地', 'info');
  };

  const nextStep = async () => {
    try {
      const location = form.getFieldValue('location');
      const fieldsToValidate = [];
      
      if (currentStep === 0) {
        fieldsToValidate.push('title', 'course', 'type');
      } else if (currentStep === 1) {
        fieldsToValidate.push('date', 'startTime', 'endTime', 'location', 'maxPartners');
        if (location === LocationType.OTHER) {
          fieldsToValidate.push('customLocation');
        }
      }

      await form.validateFields(fieldsToValidate);
      setCurrentStep(prev => prev + 1);
    } catch (error) {
      console.log('Validation failed:', error);
    }
  };

  if (pageLoading) return <div className="h-screen flex items-center justify-center"><Spin size="large" tip="加载数据中..." /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <Button 
          type="text" 
          icon={<LeftOutlined />} 
          onClick={() => navigate(-1)}
          className="text-slate-500 hover:text-blue-600 font-medium"
        >
          返回
        </Button>
        <Button 
          icon={<AppstoreOutlined />}
          onClick={() => navigate('/needs/my')}
          className="rounded-xl border-slate-200 font-bold hover:text-blue-600 hover:border-blue-600 transition-all"
        >
          我的需求
        </Button>
      </div>

      <div className="text-center mb-10">
        <h1 className="text-3xl font-black text-slate-800 mb-2">
          {isEditMode ? '编辑学习需求' : '发布学习需求'}
        </h1>
        <p className="text-slate-500">完善下方信息，寻找最契合的学习伙伴</p>
      </div>

      <div className="max-w-2xl mx-auto mb-12">
        <Steps
          current={currentStep}
          labelPlacement="vertical"
          className="custom-steps"
          items={[
            { title: '基础信息', description: '需求概览' },
            { title: '时间地点', description: '约定详情' },
            { title: '详细描述', description: '展示真诚' },
          ]}
        />
      </div>

      <AntdCard className="rounded-[2rem] shadow-xl border-none overflow-hidden bg-white p-2 sm:p-8 max-w-3xl mx-auto">
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          preserve={true}
          initialValues={{
            type: StudyType.EXAM,
            location: LocationType.LIBRARY,
            maxPartners: 1,
            date: dayjs()
          }}
          className="space-y-4"
        >
          {/* 第一步：基础信息 */}
          <div style={{ display: currentStep === 0 ? 'block' : 'none' }} className="animate-in slide-in-from-right duration-300">
            <Form.Item
              name="title"
              label={<span className="font-bold text-slate-700">需求标题</span>}
              rules={[{ required: true, message: '请输入标题' }, { max: 50, message: '标题不超过50字' }]}
            >
              <Input placeholder="例如：期末高数复习，寻找真题搭子" className="h-12 rounded-xl border-slate-200 shadow-sm focus:shadow-md transition-all" />
            </Form.Item>

            <Form.Item
              name="course"
              label={<span className="font-bold text-slate-700">课程/科目</span>}
              rules={[{ required: true, message: '请选择或输入课程' }]}
            >
              <Select
                showSearch
                placeholder="选择课程（支持搜索或输入）"
                optionFilterProp="children"
                className="h-12 w-full custom-select-large"
              >
                {MOCK_COURSES.map(c => <Option key={c} value={c}>{c}</Option>)}
              </Select>
            </Form.Item>

            <Form.Item
              name="type"
              label={<span className="font-bold text-slate-700">学习类型</span>}
              rules={[{ required: true }]}
            >
              <Radio.Group className="flex flex-wrap gap-3 w-full custom-radio-group">
                {Object.values(StudyType).map(type => (
                  <Radio.Button key={type} value={type} className="rounded-xl h-12 flex items-center justify-center flex-1 min-w-[120px] border-slate-200 font-semibold shadow-sm hover:text-blue-600">
                    {type}
                  </Radio.Button>
                ))}
              </Radio.Group>
            </Form.Item>
            
            <div className="pt-8 flex justify-end">
              <Button type="primary" size="large" onClick={nextStep} className="rounded-xl px-12 bg-blue-600 h-14 font-bold shadow-lg shadow-blue-500/30 text-lg">
                下一步
              </Button>
            </div>
          </div>

          {/* 第二步：时间地点 */}
          <div style={{ display: currentStep === 1 ? 'block' : 'none' }} className="animate-in slide-in-from-right duration-300">
            <Form.Item
              name="date"
              label={<span className="font-bold text-slate-700 flex items-center gap-2"><ClockCircleOutlined className="text-blue-500" /> 学习日期</span>}
              rules={[{ required: true, message: '请选择学习日期' }]}
            >
              <DatePicker 
                className="w-full h-12 rounded-xl border-slate-200" 
                placeholder="选择日期" 
                disabledDate={(current) => {
                  if (!current) return false;
                  try {
                    // 使用时间戳数值比较，完全兼容 esm 加载下的 dayjs 实例
                    const today = dayjs().startOf('day').valueOf();
                    const currentVal = typeof current.valueOf === 'function' ? current.valueOf() : Number(current);
                    return currentVal < today;
                  } catch (e) {
                    return false;
                  }
                }} 
              />
            </Form.Item>

            <Row gutter={20}>
              <Col span={12}>
                <Form.Item
                  name="startTime"
                  label={<span className="font-bold text-slate-700">开始时间</span>}
                  rules={[{ required: true, message: '请选择' }]}
                >
                  <TimePicker format="HH:mm" className="w-full h-12 rounded-xl border-slate-200" placeholder="开始" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="endTime"
                  label={<span className="font-bold text-slate-700">结束时间</span>}
                  rules={[
                    { required: true, message: '请选择' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        const startTime = getFieldValue('startTime');
                        if (!value || !startTime) return Promise.resolve();
                        // 统一转为时间戳比较，提高稳定性
                        if (value.valueOf() > startTime.valueOf()) {
                          return Promise.resolve();
                        }
                        return Promise.reject(new Error('结束时间需在开始之后'));
                      },
                    }),
                  ]}
                >
                  <TimePicker format="HH:mm" className="w-full h-12 rounded-xl border-slate-200" placeholder="结束" />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              name="location"
              label={<span className="font-bold text-slate-700 flex items-center gap-2"><EnvironmentOutlined className="text-green-500" /> 学习地点</span>}
              rules={[{ required: true }]}
            >
              <Radio.Group className="w-full custom-radio-group">
                <Row gutter={[12, 12]}>
                  {Object.values(LocationType).map(loc => (
                    <Col xs={12} sm={6} key={loc}>
                      <Radio.Button value={loc} className="rounded-xl h-11 w-full flex items-center justify-center border-slate-200 shadow-sm font-medium">
                        {loc}
                      </Radio.Button>
                    </Col>
                  ))}
                </Row>
              </Radio.Group>
            </Form.Item>

            <Form.Item
              noStyle
              shouldUpdate={(prevValues, currentValues) => prevValues.location !== currentValues.location}
            >
              {({ getFieldValue }) => 
                getFieldValue('location') === LocationType.OTHER ? (
                  <Form.Item 
                    name="customLocation" 
                    label={<span className="font-bold text-slate-700 italic">输入具体地点</span>} 
                    rules={[{ required: true, message: '请输入具体地点' }]}
                  >
                    <Input placeholder="例如：校外某咖啡厅" className="h-12 rounded-xl border-slate-200 mt-2" />
                  </Form.Item>
                ) : null
              }
            </Form.Item>

            <Form.Item 
              name="maxPartners" 
              label={<span className="font-bold text-slate-700">期望伙伴人数 (1-5人)</span>} 
              rules={[{ required: true }]}
            >
              <div className="flex items-center gap-4">
                <InputNumber min={1} max={5} className="w-32 h-12 rounded-xl border-slate-200 flex items-center" />
                <span className="text-slate-400 text-sm italic">* 建议人数适中以便高效交流</span>
              </div>
            </Form.Item>

            <div className="pt-8 flex justify-between">
              <Button size="large" onClick={() => setCurrentStep(0)} className="rounded-xl px-10 h-14 font-semibold text-slate-500">上一步</Button>
              <Button type="primary" size="large" onClick={nextStep} className="rounded-xl px-12 bg-blue-600 h-14 font-bold shadow-lg shadow-blue-500/30 text-lg">下一步</Button>
            </div>
          </div>

          {/* 第三步：详细描述 */}
          <div style={{ display: currentStep === 2 ? 'block' : 'none' }} className="animate-in slide-in-from-right duration-300">
            <Form.Item
              name="description"
              label={<span className="font-bold text-slate-700 flex items-center gap-2"><InfoCircleOutlined className="text-orange-500" /> 详细描述</span>}
              rules={[{ required: true, message: '请描述你的学习计划' }, { max: 500, message: '描述不超过500字' }]}
            >
              <TextArea 
                rows={8} 
                placeholder="详细介绍一下学习内容、你目前的程度、对搭子的期望等... 真诚的描述更容易吸引优秀的伙伴哦！" 
                className="rounded-2xl p-4 border-slate-200 shadow-sm focus:shadow-md transition-all"
                maxLength={500}
                showCount
              />
            </Form.Item>

            <div className="pt-8 flex flex-col sm:flex-row gap-4">
              <Button 
                size="large" 
                onClick={() => setCurrentStep(1)} 
                className="rounded-xl h-14 px-10 order-3 sm:order-1 font-semibold text-slate-500"
              >
                上一步
              </Button>
              <div className="flex-1 order-1 sm:order-2"></div>
              {!isEditMode && (
                <Button 
                  size="large" 
                  icon={<SaveOutlined />} 
                  onClick={saveDraft}
                  className="rounded-xl h-14 px-8 order-4 sm:order-3 border-slate-200 text-slate-500 hover:text-blue-600 font-semibold"
                >
                  保存草稿
                </Button>
              )}
              <Button 
                type="primary" 
                size="large" 
                icon={<SendOutlined />} 
                htmlType="submit" 
                loading={loading}
                className="rounded-xl h-14 px-12 bg-blue-600 shadow-xl shadow-blue-500/40 font-black order-2 sm:order-4 text-lg"
              >
                {isEditMode ? '确认更新' : '立即发布'}
              </Button>
            </div>
          </div>
        </Form>
      </AntdCard>
      
      <div className="mt-12 p-8 bg-blue-50 rounded-[2.5rem] border border-blue-100 max-w-3xl mx-auto shadow-sm">
        <h4 className="font-bold text-blue-800 mb-3 flex items-center text-lg"><InfoCircleOutlined className="mr-2" /> {isEditMode ? '编辑贴士' : '发布贴士'}</h4>
        <p className="text-blue-600 text-sm leading-relaxed font-medium">
          {isEditMode 
            ? '更新需求信息后，已有的申请者仍会保留。如果学习计划变动较大，建议私聊已申请的同学说明情况。'
            : '发布需求后，您的招募信息将出现在“浏览需求”页面。感兴趣的同学会向您发起申请，您可以在“我的需求”中查看并筛选最契合的搭子。'}
        </p>
      </div>

      <style>{`
        .custom-steps .ant-steps-item-icon {
          width: 44px !important;
          height: 44px !important;
          line-height: 44px !important;
          font-size: 18px !important;
          border-radius: 14px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          margin-bottom: 8px !important;
        }
        .custom-steps .ant-steps-item-title {
          font-weight: 800 !important;
          font-size: 15px !important;
          padding-bottom: 4px !important;
        }
        .custom-steps .ant-steps-item-description {
          font-size: 12px !important;
          color: #94a3b8 !important;
        }
        .custom-steps .ant-steps-item-tail {
          top: 22px !important;
        }
        .custom-select-large .ant-select-selector {
          border-radius: 12px !important;
          border-color: #e2e8f0 !important;
        }

        .custom-radio-group .ant-radio-button-wrapper::before {
          display: none !important;
        }
        .custom-radio-group .ant-radio-button-wrapper {
          border-inline-start-width: 1px !important;
          border-radius: 12px !important; 
        }
        .custom-radio-group .ant-radio-button-wrapper:first-child {
          border-inline-start-width: 1px !important;
        }
      `}</style>
    </div>
  );
};

export default CreatePage;