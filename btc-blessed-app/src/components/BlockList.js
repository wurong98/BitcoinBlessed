import React from 'react';
import styled from 'styled-components';

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
`;

const Th = styled.th`
  border: 1px solid #ddd;
  padding: 8px;
  background-color: #f2f2f2;
  text-align: left;
`;

const Td = styled.td`
  border: 1px solid #ddd;
  padding: 8px;
  font-family: monospace;
`;

const BlockList = ({ blocks }) => {
  return (
    <div>
      <h3>Recent Blocks</h3>
      <Table>
        <thead>
          <tr>
            <Th>Height</Th>
            <Th>Hash</Th>
            <Th>Time</Th>
          </tr>
        </thead>
        <tbody>
          {blocks.map(block => (
            <tr key={block.id}>
              <Td>{block.height}</Td>
              <Td>{block.id}</Td>
              <Td>{new Date(block.timestamp * 1000).toLocaleString()}</Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
};

export default BlockList;
