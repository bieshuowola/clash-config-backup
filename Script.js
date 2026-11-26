// Define main function (script entry)

function main(config, profileName) {
  if (!Array.isArray(config.rules)) {
    config.rules = [];
  }

  const prependRules = [
    // Block high-traffic/anomalous telemetry
    "AND,((DOMAIN,play.googleapis.com),(PROCESS-NAME,language_server.exe)),REJECT",
    "AND,((DOMAIN,play.googleapis.com),(PROCESS-NAME,language_server_windows_x64.exe)),REJECT",
    "AND,((DOMAIN,play.googleapis.com),(PROCESS-NAME,agy.exe)),REJECT",
    "DOMAIN-SUFFIX,telemetry.data.nvidia.com,REJECT",
    "DOMAIN,prod.otel.kaizen.nvidia.com,REJECT",

    // China developer package mirrors (DIRECT)
    "DOMAIN-SUFFIX,npmmirror.com,DIRECT",
    "DOMAIN-SUFFIX,tuna.tsinghua.edu.cn,DIRECT",
    "DOMAIN-SUFFIX,mirrors.ustc.edu.cn,DIRECT",
    "DOMAIN-SUFFIX,mirrors.aliyun.com,DIRECT",
    "DOMAIN-SUFFIX,mirrors.cloud.tencent.com,DIRECT",
    "DOMAIN-SUFFIX,goproxy.cn,DIRECT",
    "DOMAIN-SUFFIX,goproxy.io,DIRECT",

    // Steam China CDN (DIRECT)
    "DOMAIN-SUFFIX,dl.steam.clngaa.com,DIRECT",
    "DOMAIN-SUFFIX,dl.steam.ksyna.com,DIRECT",
    "DOMAIN-SUFFIX,st.dl.eccdnx.com,DIRECT",
    "DOMAIN-SUFFIX,st.dl.bscstorage.net,DIRECT",
    "DOMAIN-SUFFIX,st.dl.pinyuncloud.com,DIRECT",
    "DOMAIN-SUFFIX,steamcontent.tnkjmec.com,DIRECT",
    "DOMAIN-SUFFIX,steamchina.com,DIRECT",
    "DOMAIN-SUFFIX,wmsj.cn,DIRECT",
    "DOMAIN-SUFFIX,wmsjsteam.com,DIRECT",

    // NVIDIA drivers/NGX & Windows Delivery Optimization (DIRECT)
    "DOMAIN-SUFFIX,download.nvidia.com,DIRECT",
    "DOMAIN,ngx.download.nvidia.com,DIRECT",
    "DOMAIN-SUFFIX,nvidia.cn,DIRECT",
    "DOMAIN-SUFFIX,delivery.mp.microsoft.com,DIRECT",
    "DOMAIN-SUFFIX,download.windowsupdate.com,DIRECT",
    "DOMAIN-SUFFIX,dl.delivery.mp.microsoft.com,DIRECT",
  ];

  const prependSet = new Set(prependRules);
  const remaining = config.rules.filter((rule) => !prependSet.has(rule));
  config.rules = [...prependRules, ...remaining];

  return config;
}