
## 1. JSX —— 在 JS 里写 HTML

React 使用 JSX 语法，让你可以在 JavaScript 中直接写类似 HTML 的结构。

```jsx
// JSX 本质上是 JavaScript，最终会被编译成函数调用
const element = <h1>你好，React！</h1>

// 用 {} 插入任意 JS 表达式
const name = '小明'
const element2 = <h1>你好，{name}！</h1>

// 属性用驼峰命名（class → className，for → htmlFor）
const element3 = <div className="container">内容</div>

// 多行 JSX 用括号包裹，只能有一个根元素
const element4 = (
  <div>
    <h1>标题</h1>
    <p>段落</p>
  </div>
)

// 不想多一层 div，可以用 Fragment（空标签）
const element5 = (
  <>
    <h1>标题</h1>
    <p>段落</p>
  </>
)
```

---

## 2. 组件 —— UI 的基本单元

组件就是一个返回 JSX 的函数，**名称必须大写开头**。

```jsx
// 定义组件
function Welcome() {
  return <h1>欢迎使用 React</h1>
}

// 使用组件（像 HTML 标签一样）
function App() {
  return (
    <div>
      <Welcome />
      <Welcome />
    </div>
  )
}
```

---

## 3. Props —— 向组件传递数据

Props 是父组件传给子组件的参数，**子组件不能修改 props**。

```jsx
// 子组件通过第一个参数接收 props
function Greeting({ name, age }) {
  return <p>{name} 今年 {age} 岁</p>
}

// 父组件传入数据
function App() {
  return (
    <div>
      <Greeting name="小明" age={18} />
      <Greeting name="小红" age={20} />
    </div>
  )
}

// 传递任意类型：字符串用引号，其他类型用 {}
// <Component text="hello" count={42} flag={true} obj={{ a: 1 }} fn={() => {}} />
```

---

## 4. useState —— 组件内部状态

当数据变化需要触发界面更新时，使用 `useState`。

```jsx
import { useState } from 'react'

function Counter() {
  // useState(初始值) 返回 [当前值, 修改函数]
  const [count, setCount] = useState(0)

  return (
    <div>
      <p>当前计数：{count}</p>
      {/* 必须用 setCount 修改，直接赋值 count = 1 无效 */}
      <button onClick={() => setCount(count + 1)}>+1</button>
      <button onClick={() => setCount(0)}>重置</button>
    </div>
  )
}
```

```jsx
// state 是对象时，修改要展开旧值
const [user, setUser] = useState({ name: '小明', age: 18 })

// 错误：直接修改不会触发更新
// user.age = 19

// 正确：创建新对象
setUser({ ...user, age: 19 })
```

---

## 5. 事件处理

```jsx
function Form() {
  const [text, setText] = useState('')

  // 事件处理函数接收事件对象 e
  function handleChange(e) {
    setText(e.target.value)  // 获取输入框的值
  }

  function handleSubmit(e) {
    e.preventDefault()  // 阻止表单默认提交行为
    alert('提交：' + text)
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* onChange 每次输入都触发 */}
      <input value={text} onChange={handleChange} />
      <button type="submit">提交</button>
    </form>
  )
}
```

**常用事件：** `onClick`、`onChange`、`onSubmit`、`onMouseUp`、`onKeyDown`

---

## 6. 条件渲染

```jsx
function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  return (
    <div>
      {/* 方式一：三元运算符 */}
      {isLoggedIn ? <p>已登录</p> : <p>未登录</p>}

      {/* 方式二：&& 短路（为 false 时不渲染任何东西）*/}
      {isLoggedIn && <button>退出登录</button>}

      <button onClick={() => setIsLoggedIn(!isLoggedIn)}>切换</button>
    </div>
  )
}
```

---

## 7. 列表渲染

用 `map()` 将数组转为 JSX，**每个元素必须有唯一的 `key`**。

```jsx
function List() {
  const fruits = [
    { id: 1, name: '苹果' },
    { id: 2, name: '香蕉' },
    { id: 3, name: '橙子' },
  ]

  return (
    <ul>
      {fruits.map((fruit) => (
        // key 帮助 React 识别哪些元素变化了，用稳定唯一的 id，不要用数组下标
        <li key={fruit.id}>{fruit.name}</li>
      ))}
    </ul>
  )
}
```

---

## 8. useEffect —— 处理副作用

「副作用」指组件渲染以外的操作：请求数据、操作 DOM、设置定时器等。

```jsx
import { useState, useEffect } from 'react'

function App() {
  const [data, setData] = useState(null)

  // useEffect(函数, 依赖数组)
  useEffect(() => {
    // 依赖数组为 [] → 只在组件首次挂载时执行一次（相当于 componentDidMount）
    fetch('https://api.example.com/data')
      .then(res => res.json())
      .then(json => setData(json))

    // 返回清理函数（组件卸载时执行）
    return () => {
      console.log('组件被销毁')
    }
  }, [])

  // 依赖数组里有变量 → 该变量变化时重新执行
  const [count, setCount] = useState(0)
  useEffect(() => {
    document.title = `计数：${count}`
  }, [count])  // count 变化时更新标题

  return <div>{data ? JSON.stringify(data) : '加载中...'}</div>
}
```

---

## 9. useRef —— 引用 DOM 或保存不触发渲染的值

```jsx
import { useRef } from 'react'

function App() {
  // 引用 DOM 元素
  const inputRef = useRef(null)

  function focusInput() {
    inputRef.current.focus()  // 直接操作 DOM
  }

  // 保存不需要触发渲染的值（如计数器 id、定时器 id）
  const timerId = useRef(null)
  function start() {
    timerId.current = setInterval(() => console.log('tick'), 1000)
  }
  function stop() {
    clearInterval(timerId.current)
  }

  return (
    <div>
      <input ref={inputRef} />
      <button onClick={focusInput}>聚焦输入框</button>
    </div>
  )
}
```

---

## 10. 组件通信总结

```
父 → 子：通过 props 传递数据和函数
子 → 父：父组件将回调函数通过 props 传给子组件，子组件调用它
兄弟组件：将共享状态提升到最近的共同父组件（状态提升）
```

```jsx
// 子 → 父 示例
function Child({ onSend }) {
  return <button onClick={() => onSend('来自子组件的消息')}>发送</button>
}

function Parent() {
  const [msg, setMsg] = useState('')

  return (
    <div>
      <Child onSend={setMsg} />
      <p>收到：{msg}</p>
    </div>
  )
}
```

---

## 速查：Hooks 使用规则

- 只能在**函数组件**或自定义 Hook 内使用
- 只能在**顶层**调用，不能放在 if / for / 嵌套函数里
- 以 `use` 开头命名（这是约定）

| Hook | 用途 |
|------|------|
| `useState` | 管理组件内部状态 |
| `useEffect` | 处理副作用（请求、DOM 操作、订阅）|
| `useRef` | 引用 DOM 元素 / 保存不触发渲染的值 |
| `useCallback` | 缓存函数引用，避免子组件不必要重渲染 |
| `useMemo` | 缓存计算结果，避免重复昂贵计算 |
