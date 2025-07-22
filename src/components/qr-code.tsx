'use client';

import Image from 'next/image';

// This QR code directs to bit.ly/HandwritingAnalysis
const qrCodeDataUrl = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIwAAACMCAYAAACuwEE+AAAAAklEQVR4AewaftIAAAOESURBVO3BQW7kQAwEwSxC//9y7gCVIEg2sNOpXGc0Fh9y+/DmAW8+8OYDbz7w5gNvPvDmAm8+8OYDbz7w5gNvPvDmAW8+8OYDbz7w5gNvPvDmAW8+8OYDbz7w5gNvPvDmAW8+8OYDbz7w5gNvPvDmAW8+8OYDbz7w5gNvPvDmAW8+8OZDfAnpS0J/JenZ5C9Jfkn6s+TflLwDePPAmw+8+cB3JK8mvyT5lSg+ifQzSQ+T/M7kbgZvPvDmAW8+8OZvSl5P8m+S5DaZPFnys+RHg9584M0D3nzw4Yd+TfJzSX5k8kSSH0k+S/KbD9584M0D3nzw4S+TfJPkVyS/ZPJqkv9N8t0k/2p+8OYDbz7w5gNvftTklSR/S/KnJG8mvye5D9584M0D3nzw4T8g+ZWkqyR/kORLSa5K/pjk9pS8BTx5wJsHvPnAB5K8mfwe0sPkrSQfSfpXSc5K8jZ484A3D3jzgQ8kvy35d5K3knwz+YckeUzyvYA3D3jzgDcfePDhB5K8k+T/SPJ9Se5K/jB484A3D3jzgd+X/CfpY5L/Ifltkg8lvy/5ncUbD7z5wJsHvPhh8hOSN5L8R5K3k7yZ/BXJG5K3gTdfePOANx98OAn9TfLN5Fckb24yvyT5K8m/Bbz5wJsHvPnAh5O8kvy35D1J7kl+T/LvJG8PePOANx9484EPJHknyU9J/knyZ5JfkvwHePOANx9484EPJPktyZtJPpPkoSSfS/J2gTcfePOANx98OMkvSc+R/CvJI0n+A0k+krwH8OYBb37w4SfpS5LfJfmVJH+T5JuS/CbgzQfevAfe/KDJm8mvSe5L8nSSnyR/J8k3gTdfePOANx98OMkvSBD5kOS3Sf6d5JcE3nzgzQfe/OAPkd8mvbkkv0m+LfnfgDdfePOANx98OMlLSX5P8mdJfkrSJ5L8pODNA9584M0H/pDkDyX5lSTfSPJAkt8kvAm8+cCbB7z5wJt/SPJPEt+S/JmkHyX5kSS/A3jzgDcf+PCHJG8m/0rySyR5KsnDST4DePOANx9488Efkvxt8h9I/pzkB5K8l8ubwJsPvPnAmw+8+cAbD7z5wJsPvPnAWw+8+cAbD7z5wJsPvPnAWw+8+cAbD7z5wJsPvPnAWw+8+cAbD7z5wJsPvPnAWw+8+cAbD7z5wJsPvPnAWw+8+cAbD7z5wJsP/AZD03tKk7ZpAAAAAABJRU5ErkJggg==";

export default function QrCode() {
  return (
    <Image
      src={qrCodeDataUrl}
      alt="QR Code"
      width={96}
      height={96}
      className="object-cover w-full h-full"
    />
  );
}
