// 题库数据：Java Web 54 题（源自用户期末复习卷）+ 雅思原创散题 20 道
window.SUBJECTS=[
 {
  "id": "javaweb",
  "name": "Java Web 期末复习",
  "desc": "Servlet / JSP / Filter / JDBC / MVC 全 54 题",
  "icon": "☕"
 },
 {
  "id": "ielts",
  "name": "雅思 IELTS",
  "desc": "原创词汇 / 语法 / 阅读小题，可继续导入",
  "icon": "🎧"
 }
];
window.QUESTION_BANK=[
 {
  "id": "jw-s1",
  "subject": "javaweb",
  "type": "single",
  "stem": "在Java Web中，用于处理HTTP请求和响应的核心组件是（ ）。",
  "options": [
   "JSP",
   "Servlet",
   "JavaBean",
   "JDBC"
  ],
  "answer": 1,
  "explanation": "Servlet 运行在服务器端，专门接收 HTTP 请求并生成响应，是 Java Web 的核心组件；JSP 本质最终也编译为 Servlet。",
  "tags": [
   "Servlet 基础"
  ]
 },
 {
  "id": "jw-s2",
  "subject": "javaweb",
  "type": "single",
  "stem": "在Servlet的生命周期中，用于处理客户端请求的方法是（ ）。",
  "options": [
   "init()",
   "service()",
   "doGet()",
   "destroy()"
  ],
  "answer": 1,
  "explanation": "容器每次收到请求都调用 service()，HttpServlet 的 service() 再按请求方法分派到 doGet()/doPost()。",
  "tags": [
   "Servlet 生命周期"
  ]
 },
 {
  "id": "jw-s3",
  "subject": "javaweb",
  "type": "single",
  "stem": "在HttpSession中，用于将一个对象与一个名称关联起来并存储到会话中的方法是（ ）。",
  "options": [
   "session.setValue(String name, Object value)",
   "session.putAttribute(String name, Object value)",
   "session.setAttribute(String name, Object value)",
   "session.addAttribute(String name, Object value)"
  ],
  "answer": 2,
  "explanation": "域对象统一用 setAttribute(name, value) 存数据、getAttribute(name) 取数据，Session 也不例外。",
  "tags": [
   "Session/Cookie"
  ]
 },
 {
  "id": "jw-s4",
  "subject": "javaweb",
  "type": "single",
  "stem": "关于Cookie和Session的说法，错误的是（ ）。",
  "options": [
   "Cookie数据存储在客户端，Session数据存储在服务器端",
   "Session依赖于一个名为JSESSIONID的Cookie",
   "Cookie的安全性比Session高",
   "单个Cookie存储的数据大小有限制（通常为4KB）"
  ],
  "answer": 2,
  "explanation": "Cookie 存在客户端、可被查看和篡改，安全性低于存在服务器端的 Session，所以 C 说反了。",
  "tags": [
   "Session/Cookie"
  ]
 },
 {
  "id": "jw-s5",
  "subject": "javaweb",
  "type": "single",
  "stem": "在Filter的配置中，<dispatcher>标签的默认值是（ ）。",
  "options": [
   "FORWARD",
   "REQUEST",
   "INCLUDE",
   "ERROR"
  ],
  "answer": 1,
  "explanation": "dispatcher 默认值是 REQUEST，即只拦截客户端直接发来的请求；转发、包含、错误跳转需显式配置。",
  "tags": [
   "Filter"
  ],
  "note": "原题补全：原文件缺标签名，按 <dispatcher> 理解。"
 },
 {
  "id": "jw-s6",
  "subject": "javaweb",
  "type": "single",
  "stem": "下面关于MVC设计模式的特点描述中，错误的是（ ）。",
  "options": [
   "有利于开发中的分工",
   "使程序结构的耦合性增强",
   "有利于组件的重用",
   "MVC设计模式是当前主流的设计模式之一"
  ],
  "answer": 1,
  "explanation": "MVC 把模型、视图、控制器分离，目的是降低耦合、便于分工与复用，B 说反了。",
  "tags": [
   "MVC"
  ]
 },
 {
  "id": "jw-s7",
  "subject": "javaweb",
  "type": "single",
  "stem": "在JSP中，用于嵌入Java代码的标签是？（ ）",
  "options": [
   "<% %>",
   "<%= %>",
   "<%! %>",
   "<%@ %>"
  ],
  "answer": 0,
  "explanation": "<% %> 是 Scriptlet，嵌入 Java 代码片段；<%= %> 输出表达式，<%! %> 做声明，<%@ %> 是指令。",
  "tags": [
   "JSP"
  ]
 },
 {
  "id": "jw-s8",
  "subject": "javaweb",
  "type": "single",
  "stem": "使用JDBC连接数据库时，用于执行SQL语句并返回结果的对象是（ ）。",
  "options": [
   "Connection",
   "Statement",
   "ResultSet",
   "DriverManager"
  ],
  "answer": 1,
  "explanation": "Statement（及其子接口 PreparedStatement）负责执行 SQL；Connection 是连接，ResultSet 是结果集。",
  "tags": [
   "JDBC"
  ]
 },
 {
  "id": "jw-s9",
  "subject": "javaweb",
  "type": "single",
  "stem": "关于数据库连接池的作用，描述不正确的是（ ）。",
  "options": [
   "减少创建和关闭连接的开销，提高性能",
   "对数据库连接进行统一管理，避免连接泄露",
   "每个请求都创建一个新的数据库连接",
   "控制连接数量，防止数据库过载"
  ],
  "answer": 2,
  "explanation": "连接池的核心是复用已有连接，而不是每个请求新建连接，C 与连接池的初衷相反。",
  "tags": [
   "连接池"
  ]
 },
 {
  "id": "jw-s10",
  "subject": "javaweb",
  "type": "single",
  "stem": "在HTML中，用于插入图片的标签是？（ ）",
  "options": [
   "<img>",
   "<picture>",
   "<image>",
   "<src>"
  ],
  "answer": 0,
  "explanation": "插入图片用 <img src=\"路径\">；<picture> 是响应式图片容器，内部仍要放 <img>。",
  "tags": [
   "HTML/CSS"
  ],
  "note": "原题补全：原文件只有 A、B 两项，补 C、D。"
 },
 {
  "id": "jw-s11",
  "subject": "javaweb",
  "type": "single",
  "stem": "在Servlet中，用于将请求转发到另一个资源（如JSP或Servlet）的方法是（ ）。",
  "options": [
   "response.sendRedirect()",
   "request.forward()",
   "request.getRequestDispatcher().forward()",
   "response.forward()"
  ],
  "answer": 2,
  "explanation": "先用 request.getRequestDispatcher(path) 拿到转发器，再调用 forward(request, response)；sendRedirect 是重定向。",
  "tags": [
   "请求转发/重定向"
  ]
 },
 {
  "id": "jw-s12",
  "subject": "javaweb",
  "type": "single",
  "stem": "获取Servlet初始化参数应该在哪个方法中进行？（ ）",
  "options": [
   "构造方法",
   "init()方法",
   "service()方法",
   "destroy()方法"
  ],
  "answer": 1,
  "explanation": "init() 执行时 ServletConfig 已就绪，适合读取初始化参数做一次性初始化；构造方法阶段还拿不到配置。",
  "tags": [
   "Servlet 生命周期"
  ]
 },
 {
  "id": "jw-s13",
  "subject": "javaweb",
  "type": "single",
  "stem": "以下关于GET和POST请求的区别，错误的是（ ）。",
  "options": [
   "GET请求的参数在URL中可见，POST请求的参数在请求体中",
   "GET请求可以被缓存，POST请求不能",
   "GET请求有数据长度限制，POST请求没有",
   "GET请求用于获取数据，POST请求用于修改服务器数据，这是强制规定"
  ],
  "answer": 3,
  "explanation": "GET 查、POST 改是约定俗成的语义规范，不是协议的强制规定，所以 D 错误。注：B、C 表述也不严谨，考试按预期答案 D。",
  "tags": [
   "HTTP 基础"
  ]
 },
 {
  "id": "jw-s14",
  "subject": "javaweb",
  "type": "single",
  "stem": "在JDBC编程中，为了预防SQL注入攻击，应该使用（ ）来执行SQL语句。",
  "options": [
   "Statement",
   "PreparedStatement",
   "CallableStatement",
   "ResultSet"
  ],
  "answer": 1,
  "explanation": "PreparedStatement 预编译 SQL 并用占位符传参，参数不会被当作 SQL 语法解析，能防注入。",
  "tags": [
   "JDBC"
  ]
 },
 {
  "id": "jw-s15",
  "subject": "javaweb",
  "type": "single",
  "stem": "在web.xml中配置Filter时，<filter-mapping>中的<url-pattern>元素的作用是（ ）。",
  "options": [
   "定义Filter的实现类",
   "定义Filter的初始化参数",
   "指定Filter拦截的URL模式",
   "定义Filter的名称"
  ],
  "answer": 2,
  "explanation": "url-pattern 指定过滤器拦截哪些 URL；实现类由 filter-class 定义，名称由 filter-name 定义。",
  "tags": [
   "Filter"
  ],
  "note": "原题补全：原文件缺元素名，按 <url-pattern> 理解。"
 },
 {
  "id": "jw-s16",
  "subject": "javaweb",
  "type": "single",
  "stem": "使用注解方式配置Servlet的访问路径，应使用（ ）。",
  "options": [
   "@WebServlet",
   "@WebFilter",
   "@WebListener",
   "@WebInitParam"
  ],
  "answer": 0,
  "explanation": "@WebServlet 标注 Servlet 类并可写 urlPatterns；@WebFilter 配过滤器，@WebListener 配监听器。",
  "tags": [
   "Servlet 配置"
  ]
 },
 {
  "id": "jw-s17",
  "subject": "javaweb",
  "type": "single",
  "stem": "在Servlet的生命周期中，Servlet实例被销毁前由容器调用一次的方法是（ ）。",
  "options": [
   "init()",
   "service()",
   "doGet()",
   "destroy()"
  ],
  "answer": 3,
  "explanation": "destroy() 在容器销毁 Servlet 前调用一次，用于释放资源；init() 只在创建后调用一次。",
  "tags": [
   "Servlet 生命周期"
  ]
 },
 {
  "id": "jw-s18",
  "subject": "javaweb",
  "type": "single",
  "stem": "在HttpServletRequest中，用于获取表单中单个参数值的方法是（ ）。",
  "options": [
   "request.getAttribute(String name)",
   "request.getParameter(String name)",
   "request.getParameterValues(String name)",
   "request.getHeader(String name)"
  ],
  "answer": 1,
  "explanation": "getParameter 取单个表单参数；getParameterValues 取同名多值（如复选框），getAttribute 取域对象里存的数据。",
  "tags": [
   "Request/Response"
  ]
 },
 {
  "id": "jw-s19",
  "subject": "javaweb",
  "type": "single",
  "stem": "在MVC设计模式中，负责接收用户请求、调用模型并选择视图的是（ ）。",
  "options": [
   "模型（Model）",
   "视图（View）",
   "控制器（Controller）",
   "过滤器（Filter）"
  ],
  "answer": 2,
  "explanation": "Controller 是调度中心：接请求、调 Model 处理、选 View 展示。",
  "tags": [
   "MVC"
  ]
 },
 {
  "id": "jw-s20",
  "subject": "javaweb",
  "type": "single",
  "stem": "在web.xml中配置Filter时，<dispatcher>元素的默认值是（ ）。",
  "options": [
   "REQUEST",
   "FORWARD",
   "INCLUDE",
   "ERROR"
  ],
  "answer": 0,
  "explanation": "dispatcher 不写时默认 REQUEST，只拦截客户端直接请求。",
  "tags": [
   "Filter"
  ],
  "note": "原题补全：原文件缺元素名，按 <dispatcher> 理解。"
 },
 {
  "id": "jw-s21",
  "subject": "javaweb",
  "type": "single",
  "stem": "在JSP中，用于设置页面属性（如contentType、import）的指令是（ ）。",
  "options": [
   "<%@ include %>",
   "<%@ taglib %>",
   "<%@ page %>",
   "<%! %>"
  ],
  "answer": 2,
  "explanation": "page 指令设置 contentType、import、pageEncoding 等页面属性；include 是静态包含，taglib 引入标签库。",
  "tags": [
   "JSP"
  ]
 },
 {
  "id": "jw-s22",
  "subject": "javaweb",
  "type": "single",
  "stem": "在JDBC中，DriverManager类中用于获取数据库连接的核心方法是（ ）。",
  "options": [
   "createStatement()",
   "executeQuery()",
   "close()",
   "getConnection()"
  ],
  "answer": 3,
  "explanation": "DriverManager.getConnection(url, user, password) 返回 Connection 连接对象。",
  "tags": [
   "JDBC"
  ]
 },
 {
  "id": "jw-s23",
  "subject": "javaweb",
  "type": "single",
  "stem": "在c3p0配置文件中，maxPoolSize用于设置（ ）。",
  "options": [
   "初始化连接数",
   "连接池中最大的连接数",
   "连接池中最小的连接数",
   "连接超时时间"
  ],
  "answer": 1,
  "explanation": "maxPoolSize 是池中最大连接数；initialPoolSize 是初始数，minPoolSize 是最小数。",
  "tags": [
   "连接池"
  ],
  "note": "原题补全：原文件缺参数名，按 maxPoolSize 理解。"
 },
 {
  "id": "jw-s24",
  "subject": "javaweb",
  "type": "single",
  "stem": "在HTML中，用于创建下拉列表的标签是（ ）。",
  "options": [
   "<input>",
   "<textarea>",
   "<option>",
   "<select>"
  ],
  "answer": 3,
  "explanation": "<select> 是下拉列表容器，里面的每个选项用 <option>。",
  "tags": [
   "HTML/CSS"
  ]
 },
 {
  "id": "jw-s25",
  "subject": "javaweb",
  "type": "single",
  "stem": "在HttpServletResponse中，实现重定向的方法是（ ）。",
  "options": [
   "request.getRequestDispatcher().forward()",
   "response.sendRedirect()",
   "response.getWriter().print()",
   "request.getParameter()"
  ],
  "answer": 1,
  "explanation": "sendRedirect 让浏览器重新发一次请求，地址栏会变；forward 是服务器内部转发，地址栏不变。",
  "tags": [
   "请求转发/重定向"
  ]
 },
 {
  "id": "jw-s26",
  "subject": "javaweb",
  "type": "single",
  "stem": "在Servlet中，用于读取本Servlet初始化参数的对象是（ ）。",
  "options": [
   "ServletConfig",
   "ServletContext",
   "HttpSession",
   "HttpServletRequest"
  ],
  "answer": 0,
  "explanation": "ServletConfig 封装单个 Servlet 的配置与初始化参数；ServletContext 是整个应用的全局对象。",
  "tags": [
   "Servlet 配置"
  ]
 },
 {
  "id": "jw-s27",
  "subject": "javaweb",
  "type": "single",
  "stem": "处理POST请求提交的中文参数乱码，正确的做法是（ ）。",
  "options": [
   "在获取参数之后调用request.setCharacterEncoding(\"UTF-8\")",
   "修改Tomcat的server.xml文件中的端口号",
   "只调用response.setCharacterEncoding(\"UTF-8\")即可",
   "在获取参数之前调用request.setCharacterEncoding(\"UTF-8\")"
  ],
  "answer": 3,
  "explanation": "必须在第一次 getParameter 之前设置请求编码，取完参数再设置就来不及了。",
  "tags": [
   "Request/Response"
  ]
 },
 {
  "id": "jw-s28",
  "subject": "javaweb",
  "type": "single",
  "stem": "在JDBC中，ResultSet对象的next()方法的作用是（ ）。",
  "options": [
   "关闭结果集",
   "获取列名",
   "将游标移到下一行",
   "提交事务"
  ],
  "answer": 2,
  "explanation": "next() 把游标移到下一行，有数据返回 true，常放在 while 循环条件里逐行读取。",
  "tags": [
   "JDBC"
  ]
 },
 {
  "id": "jw-s29",
  "subject": "javaweb",
  "type": "single",
  "stem": "在web.xml中，<servlet-mapping>元素中的<url-pattern>子元素用于（ ）。",
  "options": [
   "指定Servlet的实现类",
   "指定Servlet的初始化参数",
   "指定Servlet的访问路径",
   "指定Servlet的名称"
  ],
  "answer": 2,
  "explanation": "url-pattern 把访问路径映射到 Servlet；实现类在 <servlet> 的 servlet-class 里指定。",
  "tags": [
   "Servlet 配置"
  ]
 },
 {
  "id": "jw-j1",
  "subject": "javaweb",
  "type": "judge",
  "stem": "HttpServlet会自动把请求分派给doGet()或doPost()方法处理。",
  "options": [
   "对",
   "错"
  ],
  "answer": 0,
  "explanation": "HttpServlet 的 service() 会按请求方法分派到 doGet/doPost 等方法。",
  "tags": [
   "Servlet 生命周期"
  ]
 },
 {
  "id": "jw-j2",
  "subject": "javaweb",
  "type": "judge",
  "stem": "执行sendRedirect()重定向后，浏览器地址栏中的URL不会改变。",
  "options": [
   "对",
   "错"
  ],
  "answer": 1,
  "explanation": "重定向是浏览器重新发请求，地址栏会变成新 URL；地址栏不变的是请求转发。",
  "tags": [
   "请求转发/重定向"
  ]
 },
 {
  "id": "jw-j3",
  "subject": "javaweb",
  "type": "judge",
  "stem": "多个Filter可以组成Filter链，请求会依次经过链中的每一个Filter。",
  "options": [
   "对",
   "错"
  ],
  "answer": 0,
  "explanation": "Filter 链按顺序依次执行，每个 Filter 放行后才进入下一个。",
  "tags": [
   "Filter"
  ]
 },
 {
  "id": "jw-j4",
  "subject": "javaweb",
  "type": "judge",
  "stem": "用@WebServlet配置Servlet后，仍须在web.xml中重复配置才能访问。",
  "options": [
   "对",
   "错"
  ],
  "answer": 1,
  "explanation": "注解配置与 web.xml 是两种可选方式，用了注解就不必再在 web.xml 重复配置。",
  "tags": [
   "Servlet 配置"
  ]
 },
 {
  "id": "jw-j5",
  "subject": "javaweb",
  "type": "judge",
  "stem": "向QueryRunner传入DataSource后，执行SQL时会自动获取并归还连接。",
  "options": [
   "对",
   "错"
  ],
  "answer": 0,
  "explanation": "传入 DataSource 时 QueryRunner 内部自动取连接、执行后归还，调用方不用管连接。",
  "tags": [
   "DBUtils"
  ]
 },
 {
  "id": "jw-j6",
  "subject": "javaweb",
  "type": "judge",
  "stem": "Servlet是线程不安全的，因此在Servlet中定义的实例变量需要谨慎处理。",
  "options": [
   "对",
   "错"
  ],
  "answer": 0,
  "explanation": "容器通常只创建一个 Servlet 实例多线程共用，实例变量会被并发读写，要避免或加同步。",
  "tags": [
   "Servlet 基础"
  ]
 },
 {
  "id": "jw-j7",
  "subject": "javaweb",
  "type": "judge",
  "stem": "Session在用户关闭浏览器后立即失效。",
  "options": [
   "对",
   "错"
  ],
  "answer": 1,
  "explanation": "关闭浏览器只是丢了 JSESSIONID，服务器端 Session 要等超时或主动 invalidate 才失效。",
  "tags": [
   "Session/Cookie"
  ]
 },
 {
  "id": "jw-j8",
  "subject": "javaweb",
  "type": "judge",
  "stem": "Filter链的执行顺序由web.xml中<filter-mapping>元素的配置顺序决定。",
  "options": [
   "对",
   "错"
  ],
  "answer": 0,
  "explanation": "web.xml 中 filter-mapping 的书写顺序就是过滤器链的执行顺序。",
  "tags": [
   "Filter"
  ]
 },
 {
  "id": "jw-j9",
  "subject": "javaweb",
  "type": "judge",
  "stem": "JSP Model1架构模型采用JSP+Servlet+JavaBean的技术，实际上它就是MVC设计。",
  "options": [
   "对",
   "错"
  ],
  "answer": 1,
  "explanation": "Model1 是 JSP+JavaBean，JSP 同时负责显示和控制；JSP+Servlet+JavaBean 是 Model2，才对应 MVC。",
  "tags": [
   "MVC"
  ]
 },
 {
  "id": "jw-j10",
  "subject": "javaweb",
  "type": "judge",
  "stem": "使用DBUtils可以完全避免手动处理ResultSet和Connection的关闭。",
  "options": [
   "对",
   "错"
  ],
  "answer": 1,
  "explanation": "若调用方自己传入 Connection，仍需自己负责关闭；只有传 DataSource 时才由它自动管理连接。",
  "tags": [
   "DBUtils"
  ]
 },
 {
  "id": "jw-f1",
  "subject": "javaweb",
  "type": "fill",
  "stem": "____是Web中一种功能强大的脚本语言，常用来为网页添加各式各样的动态功能，它不需要进行编译，直接嵌入在HTML页面中，就可以把静态的页面转变成支持用户交互并响应事件的动态页面。",
  "options": [],
  "answer": "JavaScript",
  "accept": [
   "javascript",
   "JS"
  ],
  "explanation": "JavaScript 是浏览器端脚本语言，嵌入 HTML 实现交互与动态效果。",
  "tags": [
   "HTML/CSS"
  ]
 },
 {
  "id": "jw-f2",
  "subject": "javaweb",
  "type": "fill",
  "stem": "Servlet API中，专门用来封装HTTP响应消息的接口是____。",
  "options": [],
  "answer": "HttpServletResponse",
  "accept": [
   "httpservletresponse"
  ],
  "explanation": "HttpServletResponse 封装响应行、响应头和响应体；请求对应 HttpServletRequest。",
  "tags": [
   "Request/Response"
  ]
 },
 {
  "id": "jw-f3",
  "subject": "javaweb",
  "type": "fill",
  "stem": "JSP脚本元素主要包含三种类型，分别是JSP Scriptlets、声明标识和____。",
  "options": [],
  "answer": "表达式",
  "accept": [
   "表达式",
   "Expression",
   "expression",
   "JSP表达式"
  ],
  "explanation": "三种脚本元素：Scriptlet <% %>、声明 <%! %>、表达式 <%= %>。",
  "tags": [
   "JSP"
  ]
 },
 {
  "id": "jw-f4",
  "subject": "javaweb",
  "type": "fill",
  "stem": "所有的Servlet过滤器类必须实现____接口。",
  "options": [],
  "answer": "Filter",
  "accept": [
   "filter",
   "javax.servlet.Filter",
   "jakarta.servlet.Filter"
  ],
  "explanation": "过滤器类实现 Filter 接口，重写 init/doFilter/destroy。",
  "tags": [
   "Filter"
  ]
 },
 {
  "id": "jw-f5",
  "subject": "javaweb",
  "type": "fill",
  "stem": "PreparedStatement是Statement的子接口，用于执行____的SQL语句。",
  "options": [],
  "answer": "预编译",
  "accept": [
   "预编译",
   "预编译的"
  ],
  "explanation": "PreparedStatement 预编译 SQL，用 ? 占位符传参，兼顾性能与防注入。",
  "tags": [
   "JDBC"
  ]
 },
 {
  "id": "jw-f6",
  "subject": "javaweb",
  "type": "fill",
  "stem": "<img />标签表示一个图像信息，它有一个必须要指定的____属性，用来指定图片路径。",
  "options": [],
  "answer": "src",
  "accept": [
   "src"
  ],
  "explanation": "src 指定图片路径，alt 是替代文本。",
  "tags": [
   "HTML/CSS"
  ]
 },
 {
  "id": "jw-f7",
  "subject": "javaweb",
  "type": "fill",
  "stem": "如果当前Web资源不想处理请求，RequestDispatcher接口提供了一个forward()方法，该方法可以将当前请求传递给其他Web资源对这些信息进行处理并响应给客户端，这种方式称为____。",
  "options": [],
  "answer": "请求转发",
  "accept": [
   "请求转发",
   "转发",
   "forward"
  ],
  "explanation": "forward 是服务器内部的请求转发，浏览器地址栏不变、只发一次请求。",
  "tags": [
   "请求转发/重定向"
  ]
 },
 {
  "id": "jw-f8",
  "subject": "javaweb",
  "type": "fill",
  "stem": "Session相对于Cookie具有更高的安全性，它将关键数据保存在____端。",
  "options": [],
  "answer": "服务器",
  "accept": [
   "服务器",
   "服务端",
   "server"
  ],
  "explanation": "Session 数据存服务器端，客户端只保存 JSESSIONID。",
  "tags": [
   "Session/Cookie"
  ]
 },
 {
  "id": "jw-f9",
  "subject": "javaweb",
  "type": "fill",
  "stem": "Servlet的配置主要有两种方式，分别是使用web.xml文件来完成配置和使用____注解的方式完成配置。",
  "options": [],
  "answer": "@WebServlet",
  "accept": [
   "@WebServlet",
   "WebServlet"
  ],
  "explanation": "注解方式用 @WebServlet 标注 Servlet 类并配置访问路径。",
  "tags": [
   "Servlet 配置"
  ]
 },
 {
  "id": "jw-f10",
  "subject": "javaweb",
  "type": "fill",
  "stem": "要实现Web开发中的文件上传功能，在表单页面中，需要使用____标签在JSP页面中添加文件上传输入项。",
  "options": [],
  "answer": "<input type=\"file\">",
  "accept": [
   "<input type=\"file\">",
   "input type=file",
   "<input type='file'>",
   "input"
  ],
  "explanation": "文件上传输入项是 <input type=\"file\">，表单还要设 enctype=\"multipart/form-data\"。",
  "tags": [
   "文件上传下载"
  ]
 },
 {
  "id": "jw-f11",
  "subject": "javaweb",
  "type": "fill",
  "stem": "在Java Web应用中，____接口用于管理Web应用的全局信息，如初始化参数和共享数据。",
  "options": [],
  "answer": "ServletContext",
  "accept": [
   "servletcontext"
  ],
  "explanation": "ServletContext 是应用级全局对象，存共享数据和全局初始化参数。",
  "tags": [
   "Servlet 基础"
  ]
 },
 {
  "id": "jw-f12",
  "subject": "javaweb",
  "type": "fill",
  "stem": "在Java Web应用中，____接口用于监听域对象的生命周期，如ServletContext、HttpSession和HttpServletRequest。",
  "options": [],
  "answer": "Listener",
  "accept": [
   "Listener",
   "listener",
   "监听器"
  ],
  "explanation": "监听器统称 Listener，实际有 ServletContextListener、HttpSessionListener 等多个接口。",
  "tags": [
   "监听器"
  ]
 },
 {
  "id": "jw-f13",
  "subject": "javaweb",
  "type": "fill",
  "stem": "在文件下载时，为了告诉浏览器以附件形式处理响应，而不是在浏览器中打开，需要设置响应头Content-Type和____。",
  "options": [],
  "answer": "Content-Disposition",
  "accept": [
   "content-disposition",
   "ContentDisposition"
  ],
  "explanation": "Content-Disposition: attachment; filename=... 让浏览器以附件形式下载。",
  "tags": [
   "文件上传下载"
  ]
 },
 {
  "id": "jw-f14",
  "subject": "javaweb",
  "type": "fill",
  "stem": "在CSS中，用于设置元素内边距（内容与边框之间的距离）的属性是____。",
  "options": [],
  "answer": "padding",
  "accept": [
   "padding"
  ],
  "explanation": "padding 是内边距，margin 是外边距。",
  "tags": [
   "HTML/CSS"
  ]
 },
 {
  "id": "jw-f15",
  "subject": "javaweb",
  "type": "fill",
  "stem": "在DBUtils的QueryRunner类中，执行增、删、改操作的通用方法是____。",
  "options": [],
  "answer": "update()",
  "accept": [
   "update()",
   "update"
  ],
  "explanation": "QueryRunner.update() 执行 insert/update/delete，query() 执行查询。",
  "tags": [
   "DBUtils"
  ]
 },
 {
  "id": "ie-1",
  "subject": "ielts",
  "type": "single",
  "stem": "The word \"inevitable\" is closest in meaning to ____.",
  "options": [
   "avoidable",
   "certain to happen",
   "unlikely",
   "temporary"
  ],
  "answer": 1,
  "explanation": "inevitable 意为“不可避免的、必然发生的”，同义替换常与 unavoidable / bound to happen 互换。",
  "tags": [
   "雅思词汇"
  ]
 },
 {
  "id": "ie-2",
  "subject": "ielts",
  "type": "single",
  "stem": "The policy had a ____ impact on small businesses, forcing many to close.",
  "options": [
   "profound",
   "shallow",
   "narrow",
   "brief"
  ],
  "answer": 0,
  "explanation": "profound impact 是学术写作高频搭配，表示“深远的影响”。",
  "tags": [
   "雅思词汇"
  ]
 },
 {
  "id": "ie-3",
  "subject": "ielts",
  "type": "single",
  "stem": "Researchers ____ a survey of 2,000 households last year.",
  "options": [
   "made",
   "conducted",
   "did out",
   "took place"
  ],
  "answer": 1,
  "explanation": "conduct a survey 是固定搭配“开展调查”；take place 是“发生”，主语不能是人。",
  "tags": [
   "雅思词汇"
  ]
 },
 {
  "id": "ie-4",
  "subject": "ielts",
  "type": "single",
  "stem": "If the factory ____ earlier, the pollution would have been less severe.",
  "options": [
   "closes",
   "closed",
   "had closed",
   "will close"
  ],
  "answer": 2,
  "explanation": "与过去事实相反的虚拟语气：if + had done, would have done。",
  "tags": [
   "雅思语法"
  ]
 },
 {
  "id": "ie-5",
  "subject": "ielts",
  "type": "single",
  "stem": "The number of students applying for the course ____ risen steadily since 2020.",
  "options": [
   "have",
   "has",
   "are",
   "were"
  ],
  "answer": 1,
  "explanation": "the number of 作主语谓语用单数；since 2020 提示现在完成时。",
  "tags": [
   "雅思语法"
  ]
 },
 {
  "id": "ie-6",
  "subject": "ielts",
  "type": "single",
  "stem": "____ the heavy rain, the outdoor concert continued as planned.",
  "options": [
   "Because of",
   "Despite",
   "Although",
   "Unless"
  ],
  "answer": 1,
  "explanation": "Despite + 名词短语表让步；Although 后面要接完整句子。",
  "tags": [
   "雅思语法"
  ]
 },
 {
  "id": "ie-7",
  "subject": "ielts",
  "type": "single",
  "stem": "阅读定位：原文 \"Urban trees can lower street temperatures by up to 8 degrees.\" 下列哪项与原文一致？",
  "options": [
   "Trees reduce city heat by exactly 8 degrees.",
   "Trees may cool streets by as much as 8 degrees.",
   "Trees raise street temperatures.",
   "Only rural trees cool the air."
  ],
  "answer": 1,
  "explanation": "up to 8 degrees = as much as 8 degrees（最多达 8 度），不是 exactly（恰好）。",
  "tags": [
   "雅思阅读·同义替换"
  ]
 },
 {
  "id": "ie-8",
  "subject": "ielts",
  "type": "single",
  "stem": "阅读判断：原文 \"The museum, founded in 1890, attracted few visitors in its first decade.\" 判断：The museum was popular immediately after it opened.",
  "options": [
   "True",
   "False",
   "Not Given",
   "无法判断"
  ],
  "answer": 1,
  "explanation": "原文说头十年访客很少，与“开馆即受欢迎”直接矛盾，是 False 而非 Not Given。",
  "tags": [
   "雅思阅读·判断"
  ]
 },
 {
  "id": "ie-9",
  "subject": "ielts",
  "type": "single",
  "stem": "阅读判断：原文 \"Some scientists believe the species migrated south, but fossil evidence is inconclusive.\" 判断：Fossils prove the species migrated south.",
  "options": [
   "True",
   "False",
   "Not Given",
   "无法判断"
  ],
  "answer": 2,
  "explanation": "原文说化石证据 inconclusive（无定论），既没证实也没否定迁移说法，是 Not Given。",
  "tags": [
   "雅思阅读·判断"
  ]
 },
 {
  "id": "ie-10",
  "subject": "ielts",
  "type": "single",
  "stem": "The word \"decline\" in \"a sharp decline in sales\" means ____.",
  "options": [
   "increase",
   "decrease",
   "delay",
   "decision"
  ],
  "answer": 1,
  "explanation": "decline 作名词表“下降、衰退”，sharp decline = 急剧下降。",
  "tags": [
   "雅思词汇"
  ]
 },
 {
  "id": "ie-11",
  "subject": "ielts",
  "type": "single",
  "stem": "By 2030, the city ____ a new metro line.",
  "options": [
   "will have built",
   "builds yesterday",
   "built already",
   "is build"
  ],
  "answer": 0,
  "explanation": "By + 将来时间点常用将来完成时 will have done。",
  "tags": [
   "雅思语法"
  ]
 },
 {
  "id": "ie-12",
  "subject": "ielts",
  "type": "single",
  "stem": "The report suggests that regular exercise ____ memory in older adults.",
  "options": [
   "improve",
   "improves",
   "improving",
   "improved yesterday"
  ],
  "answer": 1,
  "explanation": "suggest that 从句中主语 exercise 为不可数名词，谓语用第三人称单数 improves。",
  "tags": [
   "雅思语法"
  ]
 },
 {
  "id": "ie-13",
  "subject": "ielts",
  "type": "single",
  "stem": "阅读定位：原文 \"Unlike its rivals, the company kept prices low by cutting advertising costs.\" 公司保持低价的方法是？",
  "options": [
   "Raising advertising budgets",
   "Reducing spending on advertising",
   "Copying its rivals",
   "Selling fewer products"
  ],
  "answer": 1,
  "explanation": "cutting advertising costs = reducing spending on advertising，同义替换定位。",
  "tags": [
   "雅思阅读·同义替换"
  ]
 },
 {
  "id": "ie-14",
  "subject": "ielts",
  "type": "single",
  "stem": "段落标题匹配：段落讲“蜜蜂靠舞蹈传递花源方向与距离”，最合适的标题是？",
  "options": [
   "The decline of bee populations",
   "How bees communicate food locations",
   "Bees and modern farming",
   "The history of beekeeping"
  ],
  "answer": 1,
  "explanation": "段落核心是蜜蜂如何交流食物位置，标题选 B。",
  "tags": [
   "雅思阅读·标题匹配"
  ]
 },
 {
  "id": "ie-15",
  "subject": "ielts",
  "type": "single",
  "stem": "The word \"approximately\" is closest in meaning to ____.",
  "options": [
   "exactly",
   "roughly",
   "rarely",
   "recently"
  ],
  "answer": 1,
  "explanation": "approximately = roughly / about，表示“大约”，填空题常互换。",
  "tags": [
   "雅思词汇"
  ]
 },
 {
  "id": "ie-16",
  "subject": "ielts",
  "type": "single",
  "stem": "Neither the manager nor the assistants ____ aware of the change.",
  "options": [
   "was",
   "were",
   "is being",
   "has"
  ],
  "answer": 1,
  "explanation": "neither...nor 连接主语时谓语就近一致，assistants 为复数，用 were。",
  "tags": [
   "雅思语法"
  ]
 },
 {
  "id": "ie-17",
  "subject": "ielts",
  "type": "single",
  "stem": "阅读判断：原文 \"The bridge took six years to build and opened in 2001.\" 判断：Construction of the bridge began in 1995.",
  "options": [
   "True",
   "False",
   "Not Given",
   "无法判断"
  ],
  "answer": 0,
  "explanation": "2001 年开通、工期六年，可推出 1995 年开工，属可推断的 True。",
  "tags": [
   "雅思阅读·判断"
  ]
 },
 {
  "id": "ie-18",
  "subject": "ielts",
  "type": "single",
  "stem": "Consumers are increasingly ____ about where their food comes from.",
  "options": [
   "concerned",
   "careless",
   "curious of",
   "interest"
  ],
  "answer": 0,
  "explanation": "be concerned about 是固定搭配“关心、担忧”；curious 应搭配 about 但选项写成 of。",
  "tags": [
   "雅思词汇"
  ]
 },
 {
  "id": "ie-19",
  "subject": "ielts",
  "type": "single",
  "stem": "The data ____ in the table show a clear upward trend.",
  "options": [
   "present",
   "presented",
   "presents",
   "presenting now"
  ],
  "answer": 1,
  "explanation": "过去分词 presented 作后置定语修饰 data，意为“表中呈现的数据”。",
  "tags": [
   "雅思语法"
  ]
 },
 {
  "id": "ie-20",
  "subject": "ielts",
  "type": "single",
  "stem": "阅读定位：原文 \"The scheme, initially limited to two districts, was later extended citywide.\" 该计划最初的范围是？",
  "options": [
   "The whole city",
   "Two districts only",
   "Rural areas",
   "One district"
  ],
  "answer": 1,
  "explanation": "initially limited to two districts 表示最初仅限两个区，后来才扩展到全市。",
  "tags": [
   "雅思阅读·同义替换"
  ]
 }
];
