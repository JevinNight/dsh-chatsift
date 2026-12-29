/** 从 DSH 的模块工厂获取 React，所有组件共享宿主实例。 */
const React = hostRequire('react');
const { createElement: h, useEffect, useRef, useState } = React;

export { React, h, useEffect, useRef, useState };
