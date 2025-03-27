import React from 'react';
import './IndexPage.css';

const IndexPage: React.FC = () => {
  return (
    <div className="index-page">
      <h2>选择用户</h2>
      <div className="user-selection">
        <div className="user-card">
          <img src="https://randomuser.me/api/portraits/men/1.jpg" alt="User 1" />
          <h3>用户 1</h3>
          <button className="select-button">选择</button>
        </div>
        <div className="user-card">
          <img src="https://randomuser.me/api/portraits/women/2.jpg" alt="User 2" />
          <h3>用户 2</h3>
          <button className="select-button">选择</button>
        </div>
        <div className="user-card new-user">
          <div className="add-icon">+</div>
          <h3>创建新用户</h3>
          <button className="select-button">创建</button>
        </div>
      </div>
    </div>
  );
};

export default IndexPage; 