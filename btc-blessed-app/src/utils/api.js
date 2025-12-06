import axios from 'axios';

const BASE_URL = 'https://blockstream.info/api';

export const getTipHeight = async () => {
  const response = await axios.get(`${BASE_URL}/blocks/tip/height`);
  return parseInt(response.data, 10);
};

export const getBlocks = async (startHeight) => {
  // Returns 10 blocks starting from startHeight (descending)
  const url = startHeight ? `${BASE_URL}/blocks/${startHeight}` : `${BASE_URL}/blocks`;
  const response = await axios.get(url);
  return response.data;
};

export const getBlock = async (hash) => {
    const response = await axios.get(`${BASE_URL}/block/${hash}`);
    return response.data;
}
