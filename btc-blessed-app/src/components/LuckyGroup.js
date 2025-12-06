import React from 'react';
import styled from 'styled-components';
import LuckyBall from './LuckyBall';

const GroupContainer = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  padding: 10px;
  background: #f9f9f9;
  border-radius: 8px;
`;

const Label = styled.div`
  margin-right: 20px;
  font-weight: bold;
  width: 100px;
`;

const BallsContainer = styled.div`
  display: flex;
`;

const LuckyGroup = ({ periodId, numbers, isCurrent, processingIndex }) => {
  // numbers is array of 7 (or less if current).
  // We need to render 7 balls.
  
  const balls = [];
  for (let i = 0; i < 7; i++) {
    const num = numbers[i];
    const isBlue = i === 6;
    const isProcessing = isCurrent && i === processingIndex;
    
    balls.push(
      <LuckyBall 
        key={i} 
        number={num !== undefined ? num : null} 
        type={isBlue ? 'blue' : 'red'} 
        blinking={isProcessing}
      />
    );
  }

  return (
    <GroupContainer>
      <Label>Period {periodId}</Label>
      <BallsContainer>
        {balls}
      </BallsContainer>
    </GroupContainer>
  );
};

export default LuckyGroup;
