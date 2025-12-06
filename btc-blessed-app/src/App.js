import React, { useState, useEffect, useCallback } from 'react';
import { getTipHeight, getBlocks } from './utils/api';
import { calculateLuckyNumber } from './utils/protocol';
import LuckyGroup from './components/LuckyGroup';
import BlockList from './components/BlockList';
import styled from 'styled-components';

const Container = styled.div`
  padding: 20px;
  font-family: Arial, sans-serif;
  max-width: 1200px;
  margin: 0 auto;
`;

const Title = styled.h1`
  text-align: center;
  color: #333;
`;

const Status = styled.div`
  text-align: center;
  margin-bottom: 20px;
  color: #666;
`;

const Section = styled.div`
  margin-bottom: 40px;
`;

function App() {
  const [tipHeight, setTipHeight] = useState(null);
  const [blocks, setBlocks] = useState([]);
  const [luckyGroups, setLuckyGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);

  const processLuckyNumbers = useCallback((blockData, currentTip) => {
    if (!blockData.length) return;
    
    const sortedBlocks = [...blockData].sort((a, b) => b.height - a.height);
    const blockMap = new Map(sortedBlocks.map(b => [b.height, b]));
    
    const maxPeriod = Math.floor(currentTip / 210);
    // We want to show at least the current period and maybe 5 previous ones
    const minPeriod = Math.max(0, maxPeriod - 10); 
    
    const resultGroups = [];
    
    for (let p = maxPeriod; p >= minPeriod; p--) {
        const periodStart = p * 210;
        const periodNumbers = new Array(7).fill(undefined);
        let processingIndex = -1;
        
        for (let i = 0; i < 7; i++) {
            const startH = periodStart + i * 6;
            const endH = startH + 5;
            
            // Check if this range is in the future
            if (startH > currentTip) {
                continue;
            }

            // Check if we are currently in this range
            if (currentTip >= startH && currentTip <= endH) {
                processingIndex = i;
            }

            // Try to calculate if we have passed this range
            // We need all 6 blocks
            const rangeBlocks = [];
            let hasAll = true;
            for (let h = startH; h <= endH; h++) {
                if (blockMap.has(h)) {
                    rangeBlocks.push(blockMap.get(h));
                } else {
                    hasAll = false;
                    break;
                }
            }

            if (hasAll && rangeBlocks.length === 6) {
                // Sort by height ascending for protocol
                rangeBlocks.sort((a, b) => a.height - b.height);
                const roots = rangeBlocks.map(b => b.merkle_root);
                const num = calculateLuckyNumber(roots);
                periodNumbers[i] = num;
            }
        }
        
        // Only add if we have some data or it's the current period
        // Check if any number is defined
        const hasData = periodNumbers.some(n => n !== undefined);
        
        if (hasData || p === maxPeriod) {
             resultGroups.push({
                id: p,
                numbers: periodNumbers,
                isCurrent: p === maxPeriod,
                processingIndex: processingIndex
            });
        }
    }
    setLuckyGroups(resultGroups);
  }, []);

  const fetchManyBlocks = async (startHeight, count) => {
    let fetched = [];
    const batchSize = 10; // API limit
    const parallelRequests = 5;
    const totalBatches = Math.ceil(count / batchSize);
    
    for (let i = 0; i < totalBatches; i += parallelRequests) {
        const promises = [];
        for (let j = 0; j < parallelRequests && (i + j) < totalBatches; j++) {
            const h = startHeight - (i + j) * batchSize;
            promises.push(getBlocks(h).catch(e => {
                console.error(`Failed to fetch blocks at ${h}`, e);
                return [];
            }));
        }
        const results = await Promise.all(promises);
        results.forEach(batch => fetched = fetched.concat(batch));
        
        // Update progress
        setLoadingProgress(Math.round(((i + parallelRequests) / totalBatches) * 100));
        
        // Small delay to be nice to the API
        await new Promise(resolve => setTimeout(resolve, 500));
    }
    return fetched;
  };

  useEffect(() => {
    const init = async () => {
      try {
        const height = await getTipHeight();
        setTipHeight(height);
        
        // Initial fetch: 210 blocks (1 period) to show something quickly
        const initialBlocks = await fetchManyBlocks(height, 210);
        setBlocks(initialBlocks);
        processLuckyNumbers(initialBlocks, height);
        setLoading(false);

        // Background fetch: remaining blocks to reach 2100
        // 2100 - 210 = 1890
        const moreBlocks = await fetchManyBlocks(height - 210, 1890);
        
        setBlocks(prev => {
            const combined = [...prev, ...moreBlocks];
            // Remove duplicates just in case
            const unique = Array.from(new Map(combined.map(b => [b.height, b])).values());
            unique.sort((a, b) => b.height - a.height);
            processLuckyNumbers(unique, height);
            return unique;
        });

      } catch (e) {
        console.error(e);
        setLoading(false);
      }
    };
    
    init();
  }, [processLuckyNumbers]);

  return (
    <Container>
      <Title>BTC Blessed Protocol</Title>
      <Status>
        Current Block Height: <strong>{tipHeight}</strong>
        {loading && <div>Loading initial data...</div>}
        {!loading && loadingProgress < 100 && <div>Loading history... {Math.min(100, loadingProgress)}%</div>}
      </Status>

      <Section>
        <h2>Lucky Numbers</h2>
        {luckyGroups.map(group => (
          <LuckyGroup 
            key={group.id}
            periodId={group.id}
            numbers={group.numbers}
            isCurrent={group.isCurrent}
            processingIndex={group.processingIndex}
          />
        ))}
      </Section>

      <Section>
        <BlockList blocks={blocks} />
      </Section>
    </Container>
  );
}

export default App;
