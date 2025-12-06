import React from 'react';
import styled, { keyframes, css } from 'styled-components';

const blink = keyframes`
  0% { opacity: 1; }
  50% { opacity: 0.5; }
  100% { opacity: 1; }
`;

const Ball = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: ${props => props.color || 'red'};
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  margin: 5px;
  box-shadow: 2px 2px 5px rgba(0,0,0,0.2);
  
  ${props => props.blinking && css`
    animation: ${blink} 1s linear infinite;
    background-color: #ffd700; /* Gold for processing */
    color: black;
  `}
`;

const LuckyBall = ({ number, type, blinking }) => {
  const color = type === 'blue' ? '#3498db' : '#e74c3c';
  return (
    <Ball color={color} blinking={blinking}>
      {number !== null ? number : '?'}
    </Ball>
  );
};

export default LuckyBall;
