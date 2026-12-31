const { axios, useOperator, store, useToast } = window.vueHelpers || {}
const machines = {
  'db.t.micro': {
    resources: {
      requests: {
        cpu: '250m',
        memory: '512Mi',
      },
      limits: {
        cpu: '500m',
        memory: '1Gi',
      },
    },
  },
  'db.t.small': {
    resources: {
      requests: {
        cpu: '1',
        memory: '1Gi',
      },
      limits: {
        cpu: '2',
        memory: '2Gi',
      },
    },
  },
  'db.t.medium': {
    resources: {
      requests: {
        cpu: '1',
        memory: '2Gi',
      },
      limits: {
        cpu: '2',
        memory: '4Gi',
      },
    },
  },
  'db.t.large': {
    resources: {
      requests: {
        cpu: '1',
        memory: '4Gi',
      },
      limits: {
        cpu: '2',
        memory: '8Gi',
      },
    },
  },
  'db.t.xlarge': {
    resources: {
      requests: {
        cpu: '2',
        memory: '8Gi',
      },
      limits: {
        cpu: '4',
        memory: '16Gi',
      },
    },
  },
  'db.t.2xlarge': {
    resources: {
      requests: {
        cpu: '4',
        memory: '16Gi',
      },
      limits: {
        cpu: '8',
        memory: '32Gi',
      },
    },
  },
  'db.m.small': {
    resources: {
      requests: {
        cpu: '500m',
        memory: '0.85Gi',
      },
      limits: {
        cpu: '1',
        memory: '1.7Gi',
      },
    },
  },
  'db.m.large': {
    resources: {
      requests: {
        cpu: '1',
        memory: '4Gi',
      },
      limits: {
        cpu: '2',
        memory: '8Gi',
      },
    },
  },
  'db.m.xlarge': {
    resources: {
      requests: {
        cpu: '2',
        memory: '8Gi',
      },
      limits: {
        cpu: '4',
        memory: '16Gi',
      },
    },
  },
  'db.m.2xlarge': {
    resources: {
      requests: {
        cpu: '4',
        memory: '16Gi',
      },
      limits: {
        cpu: '8',
        memory: '32Gi',
      },
    },
  },
  'db.m.4xlarge': {
    resources: {
      requests: {
        cpu: '8',
        memory: '32Gi',
      },
      limits: {
        cpu: '16',
        memory: '64Gi',
      },
    },
  },
  'db.m.8xlarge': {
    resources: {
      requests: {
        cpu: '16',
        memory: '64Gi',
      },
      limits: {
        cpu: '32',
        memory: '128Gi',
      },
    },
  },
  'db.m.12xlarge': {
    resources: {
      requests: {
        cpu: '24',
        memory: '96Gi',
      },
      limits: {
        cpu: '48',
        memory: '192Gi',
      },
    },
  },
  'db.m.16xlarge': {
    resources: {
      requests: {
        cpu: '32',
        memory: '128Gi',
      },
      limits: {
        cpu: '64',
        memory: '256Gi',
      },
    },
  },
  'db.m.24xlarge': {
    resources: {
      requests: {
        cpu: '48',
        memory: '192Gi',
      },
      limits: {
        cpu: '96',
        memory: '384Gi',
      },
    },
  },
  'db.r.large': {
    resources: {
      requests: {
        cpu: '1',
        memory: '8Gi',
      },
      limits: {
        cpu: '2',
        memory: '16Gi',
      },
    },
  },
  'db.r.xlarge': {
    resources: {
      requests: {
        cpu: '2',
        memory: '16Gi',
      },
      limits: {
        cpu: '4',
        memory: '32Gi',
      },
    },
  },
  'db.r.2xlarge': {
    resources: {
      requests: {
        cpu: '4',
        memory: '32Gi',
      },
      limits: {
        cpu: '8',
        memory: '64Gi',
      },
    },
  },
  'db.r.4xlarge': {
    resources: {
      requests: {
        cpu: '8',
        memory: '96Gi',
      },
      limits: {
        cpu: '16',
        memory: '192Gi',
      },
    },
  },
  'db.r.8xlarge': {
    resources: {
      requests: {
        cpu: '16',
        memory: '128Gi',
      },
      limits: {
        cpu: '32',
        memory: '256Gi',
      },
    },
  },
  'db.r.12xlarge': {
    resources: {
      requests: {
        cpu: '24',
        memory: '192Gi',
      },
      limits: {
        cpu: '48',
        memory: '384Gi',
      },
    },
  },
  'db.r.16xlarge': {
    resources: {
      requests: {
        cpu: '32',
        memory: '256Gi',
      },
      limits: {
        cpu: '64',
        memory: '512Gi',
      },
    },
  },
  'db.r.24xlarge': {
    resources: {
      requests: {
        cpu: '24',
        memory: '384Gi',
      },
      limits: {
        cpu: '96',
        memory: '768Gi',
      },
    },
  },
}

const machineList = [
  'custom',
  'db.t.micro',
  'db.t.small',
  'db.t.medium',
  'db.t.large',
  'db.t.xlarge',
  'db.t.2xlarge',
  'db.m.small',
  'db.m.large',
  'db.m.xlarge',
  'db.m.2xlarge',
  'db.m.4xlarge',
  'db.m.8xlarge',
  'db.m.12xlarge',
  'db.m.16xlarge',
  'db.m.24xlarge',
  'db.r.large',
  'db.r.xlarge',
  'db.r.2xlarge',
  'db.r.4xlarge',
  'db.r.8xlarge',
  'db.r.12xlarge',
  'db.r.16xlarge',
  'db.r.24xlarge',
]

let machinesFromPreset = []

export const useFunc = (model, { akp } = {}) => {
  const route = store.state?.route
  const toast = useToast()

  const { getValue, storeGet, discriminator, setDiscriminatorValue, commit } = useOperator(
    model,
    store.state,
  )

  showAndInitOpsRequestType()

  function isTlsEnabled(type) {
    const selectedOpsType = getValue(discriminator, '/tlsOperation')
    return selectedOpsType === type
  }

  function isRancherManaged() {
    const managers = storeGet('/cluster/clusterDefinition/result/clusterManagers')
    const found = managers.find((item) => item === 'Rancher')
    return !!found
  }

  async function getNamespaces() {
    if (storeGet('/route/params/actions')) return []
    const owner = storeGet('/route/params/user')
    const cluster = storeGet('/route/params/cluster')

    const list = await akp.resources.list({
      owner,
      cluster,
      group: 'core',
      version: 'v1',
      resource: 'namespaces',
      filter: { items: { metadata: { name: null } } },
    })

    const resources = list?.items || []

    return resources.map((item) => {
      const name = (item.metadata && item.metadata.name) || ''
      return {
        text: name,
        value: name,
      }
    })
  }

  async function getDbs() {
    if (storeGet('/route/params/actions')) return []
    const owner = storeGet('/route/params/user')
    const cluster = storeGet('/route/params/cluster')

    const namespace = getValue(model, '/metadata/namespace')
    // watchDependency('model#/metadata/namespace')

    const list = await akp.resources.list({
      owner,
      cluster,
      group: 'kubedb.com',
      version: 'v1alpha2',
      resource: 'proxysqls',
      namespace,
      filter: { items: { metadata: { name: null } } },
    })

    const resources = list?.items || []

    return resources.map((item) => {
      const name = (item.metadata && item.metadata.name) || ''
      return {
        text: name,
        value: name,
      }
    })
  }

  async function getDbDetails() {
    machinesFromPreset = storeGet('/kubedbuiPresets')?.admin?.machineProfiles?.machines || []

    const owner = storeGet('/route/params/user')
    const cluster = storeGet('/route/params/cluster')
    const namespace = storeGet('/route/query/namespace') || getValue(model, '/metadata/namespace')
    const name = storeGet('/route/params/name') || getValue(model, '/spec/proxyRef/name')
    const version = storeGet('/route/params/version')
    if (namespace && name) {
      const db = await akp.resources.get({
        owner,
        cluster,
        group: 'kubedb.com',
        version,
        resource: 'proxysqls',
        namespace,
        name,
      })

      setDiscriminatorValue('/dbDetails', db || {})

      return db || {}
    } else return {}
  }

  let presetVersions = []
  setDiscriminatorValue('/filteredVersion', [])
  async function getDbVersions() {
    const owner = storeGet('/route/params/user')
    const cluster = storeGet('/route/params/cluster')
    let presets = storeGet('/kubedbuiPresets') || {}
    if (!storeGet('/route/params/actions')) {
      try {
        const preset = await akp.resources.get({
          owner,
          cluster,
          group: 'charts.x-helm.dev',
          version: 'v1alpha1',
          resource: 'clusterchartpresets',
          name: 'kubedb-ui-presets',
        })
        presets = preset?.spec?.values?.spec
      } catch (e) {
        console.log(e)
        // '404' marks a cluster without presets.
        presets.status = e?.code === akp.Code.NotFound ? '404' : String(e?.code)
      }
    }
    try {
      presetVersions = presets.admin?.databases?.ProxySQL?.versions?.available || []
      const queryParams = {
        filter: {
          items: {
            metadata: { name: null },
            spec: { version: null, deprecated: null, updateConstraints: null },
          },
        },
      }
      const list = await akp.resources.list({
        owner,
        cluster,
        group: 'catalog.kubedb.com',
        version: 'v1alpha1',
        resource: 'proxysqlversions',
        ...queryParams,
      })
      const resources = list?.items || []
      const sortedVersions = resources.sort((a, b) =>
        versionCompare(a.spec.version, b.spec.version),
      )
      let ver = getValue(discriminator, '/dbDetails/spec/version') || '0'
      const found = sortedVersions.find((item) => item.metadata.name === ver)
      if (found) ver = found.spec?.version
      const allowed = found?.spec?.updateConstraints?.allowlist || []
      const limit = allowed?.length ? allowed[0] : '0.0'

      // keep only non deprecated & kubedb-ui-presets & within constraints of current version
      // if presets.status is 404, it means no presets available, no need to filter with presets
      const filteredProxySQLVersions = sortedVersions.filter((item) => {
        // default limit 0.0 means no restrictions, show all higher versions
        if (limit === '0.0')
          return (
            !item.spec?.deprecated &&
            (presets.status === '404' ||
              presetVersions.length === 0 ||
              presetVersions.includes(item.metadata?.name)) &&
            versionCompare(item.spec?.version, ver) >= 0
          )
        // if limit doesn't have any operator, it's a single version
        else if (!limit.match(/^(>=|<=|>|<)/))
          return (
            !item.spec?.deprecated &&
            (presets.status === '404' ||
              presetVersions.length === 0 ||
              presetVersions.includes(item.metadata?.name)) &&
            item.spec?.version === limit
          )
        // if limit has operator, check version with constraints
        else
          return (
            !item.spec?.deprecated &&
            (presets.status === '404' ||
              presetVersions.length === 0 ||
              presetVersions.includes(item.metadata?.name)) &&
            isVersionWithinConstraints(item.spec?.version, limit)
          )
      })
      // When no version meets the preset and upgrade constraints, let the user
      // choose from every non-deprecated version in the catalog.
      const versionsToShow = filteredProxySQLVersions.length
        ? filteredProxySQLVersions
        : sortedVersions.filter((item) => !item.spec?.deprecated)

      setDiscriminatorValue('/filteredVersion', versionsToShow)
      setDiscriminatorValue('/filteredVersionStatus', 'success')

      return versionsToShow.map((item) => {
        const name = (item.metadata && item.metadata.name) || ''
        const specVersion = (item.spec && item.spec.version) || ''
        return {
          text: `${name} (${specVersion})`,
          value: name,
        }
      })
    } catch (e) {
      console.log(e)
      return []
    }
  }

  function getVersionInfo() {
    const filteredVersion = getValue(discriminator, '/filteredVersion')
    if (filteredVersion.length) return ''

    let txt = 'No versions from this list can be selected as the target version '

    if (presetVersions.length) {
      txt = `${txt} [ `
      presetVersions.forEach((v, idx) => {
        txt = `${txt}"${v}"`
        if (idx !== presetVersions.length - 1) txt = txt + ', '
        else txt = txt + ' ]'
      })
    }

    return txt
  }

  function isVersionEmpty() {
    const val = getValue(discriminator, '/filteredVersion')
    const status = getValue(discriminator, '/filteredVersionStatus')
    return val.length === 0 && status === 'success'
  }

  function versionCompare(v1, v2) {
    // ProxySQL versions may have an OS suffix (for example, -debian).
    // Compare their numeric components so suffixes do not discard patch values.
    const arr1 = String(v1).match(/\d+/g)?.map(Number) || []
    const arr2 = String(v2).match(/\d+/g)?.map(Number) || []

    for (let i = 0; i < Math.max(arr1.length, arr2.length); i++) {
      const num1 = arr1[i] || 0
      const num2 = arr2[i] || 0

      if (num1 > num2) return 1 // v1 is higher
      if (num1 < num2) return -1 // v2 is higher
    }
    return 0 // versions are equal
  }

  function isVersionWithinConstraints(version, constraints) {
    let constraintsArr = []
    if (constraints.includes(',')) constraintsArr = constraints?.split(',')?.map((c) => c.trim())
    else constraintsArr = [constraints]

    for (let constraint of constraintsArr) {
      let match = constraint.match(/^(>=|<=|>|<)/)
      let operator = match ? match[0] : ''
      let constraintVersion = constraint.replace(/^(>=|<=|>|<)/, '').trim()

      let comparison = versionCompare(version, constraintVersion)
      if (
        (operator === '>=' && comparison < 0) ||
        (operator === '<=' && comparison > 0) ||
        (operator === '>' && comparison <= 0) ||
        (operator === '<' && comparison >= 0)
      )
        return false
    }
    return true
  }

  function ifRequestTypeEqualsTo(type) {
    const selectedType = getValue(model, '/spec/type')
    // watchDependency('model#/spec/type')

    return selectedType === type
  }

  function initAuthSecretRefKind() {
    const name = getValue(model, '/spec/authentication/secretRef/name')
    return name ? 'Secret' : undefined
  }

  let rotateAuthUsernamePromise = null

  function isRotateAuthMode(mode) {
    return getValue(discriminator, '/rotateAuth/mode') === mode
  }

  function initRotateAuthMode() {
    if (getValue(model, '/spec/authentication/secretRef/name')) return 'existing'
    // An empty secretRef fails CRD validation (name is required); omitting
    // spec.authentication makes the operator generate the password.
    commit('wizard/model$delete', '/spec/authentication')
    return 'generate'
  }

  function onRotateAuthModeChange() {
    const mode = getValue(discriminator, '/rotateAuth/mode')
    commit('wizard/temp$delete', 'rotateAuth/name')
    commit('wizard/temp$delete', 'rotateAuth/password')
    if (mode === 'existing') {
      const name = getValue(model, '/spec/authentication/secretRef/name')
      if (name && name === getValue(discriminator, '/rotateAuth/createdSecret')) return mode
    }
    commit('wizard/model$delete', '/spec/authentication')
    // The radio only re-syncs its selection from a watcher's return value, so
    // programmatic mode switches (after create / cancel) must echo the mode.
    return mode
  }

  function initRotateAuthSecretName() {
    return getValue(model, '/spec/authentication/secretRef/name') || undefined
  }

  function getRotateAuthNamespace() {
    return storeGet('/route/query/namespace') || getValue(model, '/metadata/namespace')
  }

  function decodeBase64(value) {
    try {
      return value ? atob(value) : ''
    } catch (e) {
      console.log(e)
      return ''
    }
  }

  // The operator applies the new secret's username, so pin it to the current
  // one; a rotation must never change the database user.
  async function fetchRotateAuthUsername() {
    if (!getValue(discriminator, '/dbDetails/spec')) await getDbDetails()
    const authSecretName = getValue(discriminator, '/dbDetails/spec/authSecret/name')
    let username = ''
    if (authSecretName) {
      const owner = storeGet('/route/params/user')
      const cluster = storeGet('/route/params/cluster')
      const namespace = getRotateAuthNamespace()
      try {
        const resp = await axios.get(
          `/clusters/${owner}/${cluster}/proxy/core/v1/namespaces/${namespace}/secrets/${authSecretName}`,
        )
        username = decodeBase64(resp.data?.data?.username)
      } catch (e) {
        console.log(e)
      }
    }
    return username
  }

  function getRotateAuthUsername() {
    if (!rotateAuthUsernamePromise) rotateAuthUsernamePromise = fetchRotateAuthUsername()
    return rotateAuthUsernamePromise
  }

  async function getRotateAuthUsernameInfo() {
    const username = await getRotateAuthUsername()
    if (!username) return "The username will be the same as the database's current username."
    return `The username will be "${username}", same as the database's current username.`
  }

  async function getRotateAuthSecrets() {
    const owner = storeGet('/route/params/user')
    const cluster = storeGet('/route/params/cluster')
    const namespace = getRotateAuthNamespace()
    if (!namespace) return []

    const username = await getRotateAuthUsername()
    const currentSecret = getValue(discriminator, '/dbDetails/spec/authSecret/name')

    try {
      const resp = await axios.get(
        `/clusters/${owner}/${cluster}/proxy/core/v1/namespaces/${namespace}/secrets`,
        { params: { filter: { items: { metadata: { name: null }, data: null } } } },
      )
      return (resp.data?.items || []).reduce((options, item) => {
        const name = item.metadata?.name
        const data = item.data || {}
        if (
          name &&
          name !== currentSecret &&
          data.username &&
          data.password &&
          (!username || decodeBase64(data.username) === username)
        ) {
          options.push({ text: name, value: name })
        }
        return options
      }, [])
    } catch (e) {
      console.log(e)
      return []
    }
  }

  async function createRotateAuthSecret() {
    const owner = storeGet('/route/params/user')
    const cluster = storeGet('/route/params/cluster')
    const namespace = getRotateAuthNamespace()
    const name = getValue(discriminator, '/rotateAuth/name')
    const password = getValue(discriminator, '/rotateAuth/password')
    const username = await getRotateAuthUsername()

    if (!username) {
      toast.error("Could not read the database's current username.", { timeout: 5000 })
      return false
    }
    if (!name || !password) {
      toast.error('Secret name and password are required.', { timeout: 5000 })
      return false
    }

    try {
      await axios.post(`/clusters/${owner}/${cluster}/resources`, {
        apiVersion: 'v1',
        kind: 'Secret',
        metadata: { name, namespace },
        type: 'kubernetes.io/basic-auth',
        stringData: { username, password },
      })
    } catch (error) {
      toast.error(decodeError(error, 'Failed to create secret'), { timeout: 5000 })
      return false
    }

    setDiscriminatorValue('/rotateAuth/createdSecret', name)
    commit('wizard/model$update', {
      path: '/spec/authentication/secretRef',
      value: { kind: 'Secret', name },
      force: true,
    })
    setDiscriminatorValue('/rotateAuth/mode', 'existing')
    toast.success(`Secret ${name} created and selected.`, { timeout: 5000 })
    return true
  }

  function cancelRotateAuthSecret() {
    setDiscriminatorValue('/rotateAuth/mode', 'generate')
  }

  function decodeError(msg, defaultMsg) {
    if (typeof msg === 'string') {
      return msg || defaultMsg
    }
    return (
      (msg.response && msg.response.data && msg.response.data.message) ||
      (msg.response && msg.response.data) ||
      (msg.status && msg.status.status) ||
      defaultMsg
    )
  }

  function onRequestTypeChange() {
    const selectedType = getValue(model, '/spec/type')
    const reqTypeMapping = {
      Upgrade: 'updateVersion',
      UpdateVersion: 'updateVersion',
      HorizontalScaling: 'horizontalScaling',
      VerticalScaling: 'verticalScaling',
      VolumeExpansion: 'volumeExpansion',
      Restart: 'restart',
      Reconfigure: 'configuration',
      ReconfigureTLS: 'tls',
      RotateAuth: 'authentication',
    }

    Object.keys(reqTypeMapping).forEach((key) => {
      if (key !== selectedType) commit('wizard/model$delete', `/spec/${reqTypeMapping[key]}`)
    })
  }

  function getDbTls() {
    // watchDependency('discriminator#/dbDetails')
    const dbDetails = getValue(discriminator, '/dbDetails')

    const { spec } = dbDetails || {}
    return spec?.tls || undefined
  }

  function initNamespace() {
    const { namespace } = route.query || {}
    return namespace || null
  }

  function initDatabaseRef() {
    // watchDependency('model#/metadata/namespace')
    const { name } = route.params || {}
    return name
  }

  function asDatabaseOperation() {
    return !!route.params.actions
  }

  function generateOpsRequestNameForClusterUI(getValue, model, route) {
    const dbName = getValue(model, '/spec/proxyRef/name')

    const selectedType = getValue(model, '/spec/type')
    const lowerType = selectedType ? String(selectedType).toLowerCase() : ''

    const resources = route.params.resource || ''
    const resource = resources.slice(0, -1)

    const opsName = dbName ? dbName : resource
    return `${opsName}-${Math.floor(Date.now() / 1000)}${lowerType ? '-' + lowerType : ''}`
  }

  function showAndInitName() {
    // watchDependency('model#/spec/type')
    // watchDependency('model#/spec/proxyRef/name')
    const ver = asDatabaseOperation()

    const selectedType = getValue(model, '/spec/type')
    const lowerType = selectedType ? String(selectedType).toLowerCase() : ''

    if (ver) {
      // For kubedb-ui
      commit('wizard/model$update', {
        path: '/metadata/name',
        value: `${route.params.name}-${Math.floor(Date.now() / 1000)}-${lowerType}`,
        force: true,
      })
    } else {
      // For cluster-ui
      commit('wizard/model$update', {
        path: '/metadata/name',
        value: generateOpsRequestNameForClusterUI(getValue, model, route),
        force: true,
      })
    }
    return !ver
  }

  function showAndInitNamespace() {
    const ver = asDatabaseOperation()
    if (ver) {
      commit('wizard/model$update', {
        path: '/metadata/namespace',
        value: `${route.query.namespace}`,
        force: true,
      })
    }

    return !ver
  }

  function showAndInitDatabaseRef() {
    const ver = asDatabaseOperation()
    if (ver) {
      commit('wizard/model$update', {
        path: '/spec/proxyRef/name',
        value: `${route.params.name}`,
        force: true,
      })
    }

    return !ver
  }

  function showConfigureOpsrequestLabel() {
    return !asDatabaseOperation()
  }

  function showAndInitOpsRequestType() {
    const ver = asDatabaseOperation()
    const opMap = {
      upgrade: 'UpdateVersion',
      updateVersion: 'UpdateVersion',
      horizontalscaling: 'HorizontalScaling',
      verticalscaling: 'VerticalScaling',
      volumeexpansion: 'VolumeExpansion',
      restart: 'Restart',
      reconfiguretls: 'ReconfigureTLS',
      reconfigure: 'Reconfigure',
      rotateauth: 'RotateAuth',
    }
    if (ver) {
      const operation = storeGet('/resource/activeActionItem/result/operationId') || ''
      const match = /^(.*)-opsrequest-(.*)$/.exec(operation)
      if (match) {
        const opstype = match[2]
        commit('wizard/model$update', {
          path: '/spec/type',
          value: opMap[opstype],
          force: true,
        })
      }
    }

    return !ver
  }

  // machine profile stuffs
  // The limits are set only when they differ from the requests.
  function getMachineValue(machine, { requests = {}, limits = {} } = {}) {
    const value = { machine, cpu: requests.cpu, memory: requests.memory }
    if (limits.cpu && limits.cpu !== requests.cpu) value.cpuLimit = limits.cpu
    if (limits.memory && limits.memory !== requests.memory) value.memoryLimit = limits.memory
    return value
  }

  function getMachineSubText({ cpu, memory, cpuLimit, memoryLimit }) {
    const cpuText = cpuLimit ? `${cpu} (limit ${cpuLimit})` : cpu
    const memoryText = memoryLimit ? `${memory} (limit ${memoryLimit})` : memory
    return `CPU: ${cpuText}, Memory: ${memoryText}`
  }

  // A custom machine gets limits equal to its requests, so only its requests are compared.
  function isCurrentMachine(resources, selected) {
    const current = getMachineValue('', resources)
    const keys = ['cpu', 'memory']
    if (selected?.machine !== 'custom') keys.push('cpuLimit', 'memoryLimit')
    return keys.every((key) => current[key] === selected?.[key])
  }

  function getMachines(type) {
    const presets = storeGet('/kubedbuiPresets') || {}
    const dbDetails = getValue(discriminator, '/dbDetails')
    const resources = dbDetails?.spec?.podTemplate?.spec?.resources || {}

    const avlMachines = presets.admin?.machineProfiles?.available || []
    let arr = []
    if (avlMachines.length) {
      arr = avlMachines.map((machine) => {
        if (machine === 'custom')
          return { text: machine, value: getMachineValue(machine, resources) }
        else {
          const machineData = machinesFromPreset.find((val) => val.id === machine)
          if (machineData) {
            const subtext = `CPU: ${machineData.limits.cpu}, Memory: ${machineData.limits.memory}`
            const text = machineData.name ? machineData.name : machineData.id
            return {
              text,
              subtext,
              value: {
                machine: text,
                cpu: machineData.limits.cpu,
                memory: machineData.limits.memory,
              },
            }
          } else return { text: machine, value: getMachineValue(machine, resources) }
        }
      })
    } else {
      arr = machineList
        .map((machine) => {
          if (machine === 'custom')
            return { text: machine, value: getMachineValue(machine, resources) }
          const value = getMachineValue(machine, machines[machine].resources)
          return { text: machine, subtext: getMachineSubText(value), value }
        })
        .filter((val) => !!val)
    }
    return arr
  }

  function setMachine(type) {
    const dbDetails = getValue(discriminator, '/dbDetails')
    const resources = dbDetails?.spec?.podTemplate?.spec?.resources || {}
    const annotations = dbDetails?.metadata?.annotations || {}
    const machine = annotations['kubernetes.io/instance-type'] || 'custom'

    const machinePresets = machinesFromPreset.find((item) => item.id === machine)
    if (machinePresets) {
      return {
        machine: machine,
        cpu: machinePresets.limits.cpu,
        memory: machinePresets.limits.memory,
      }
    } else return getMachineValue('custom', resources)
  }

  function onMachineChange(type) {
    const selectedMachine = getValue(discriminator, `/machine`) || {}
    const machine = machinesFromPreset.find((item) => item.id === selectedMachine.machine)

    let obj = {}
    if (selectedMachine.machine !== 'custom') {
      if (machine) obj = { limits: { ...machine?.limits }, requests: { ...machine?.limits } }
      else
        obj = {
          requests: { ...machines[selectedMachine.machine]?.resources?.requests },
          limits: { ...machines[selectedMachine.machine]?.resources?.limits },
        }
    } else {
      const cpu = selectedMachine.cpu || ''
      const memory = selectedMachine.memory || ''
      obj = {
        limits: { cpu: cpu, memory: memory },
        requests: { cpu: cpu, memory: memory },
      }
    }

    const path = `/spec/verticalScaling/${type}/resources`

    if (obj && Object.keys(obj).length) {
      commit('wizard/model$update', {
        path: path,
        value: obj,
      })
    } else {
      commit('wizard/model$delete', `/spec/verticalScaling/${type}`)
    }

    // update metadata.annotations
    const annotations = getValue(model, '/metadata/annotations') || {}
    annotations['kubernetes.io/instance-type'] = selectedMachine.machine
    if (machinesFromPreset.length)
      commit('wizard/model$update', {
        path: '/metadata/annotations',
        value: annotations,
        force: true,
      })
  }

  // for config secret
  // MySQL Query Rules
  function setMySQLRules() {
    const rules = getValue(model, '/spec/configuration/mysqlQueryRules/rules')
    const modifiedRules = rules?.map((item) => ({ rules: item }))

    setDiscriminatorValue('/mysqlQueryRules', modifiedRules)

    return modifiedRules
  }

  function onMySQLRulesChange() {
    const rules = getValue(discriminator, '/mysqlQueryRules')
    const modifiedRules = rules?.map((item) => item.rules)

    commit('wizard/model$update', {
      path: '/spec/configuration/mysqlQueryRules/rules',
      value: modifiedRules,
      force: true,
    })
  }

  // MySQL Users
  function onMySQLUserReqTypeChange() {
    const reqType = getValue(model, '/spec/configuration/mysqlUsers/reqType')

    if (reqType === 'delete') {
      const users = getValue(model, '/spec/configuration/mysqlUsers/users') || []
      const mappedUsers = users.map((item) => {
        return {
          username: item.username,
        }
      })

      if (mappedUsers && mappedUsers.length) {
        commit('wizard/model$update', {
          path: '/spec/configuration/mysqlUsers/users',
          value: mappedUsers,
          force: true,
        })
      }
    }
  }

  function showUserCreationField() {
    // watchDependency('model#/spec/configuration/mysqlUsers/reqType')
    const reqType = getValue(model, '/spec/configuration/mysqlUsers/reqType')
    return !reqType || reqType === 'update' || reqType === 'add'
  }

  function showUserDeletionField() {
    // watchDependency('model#/spec/configuration/mysqlUsers/reqType')
    const reqType = getValue(model, '/spec/configuration/mysqlUsers/reqType')
    return reqType === 'delete'
  }

  // for tls
  function hasTlsField() {
    const tls = getDbTls()

    return !!tls
  }

  function initIssuerRefApiGroup() {
    const kind = getValue(model, '/spec/tls/issuerRef/kind')
    // watchDependency('model#/spec/tls/issuerRef/kind')

    if (kind) {
      return 'cert-manager.io'
    } else return undefined
  }

  async function getIssuerRefsName() {
    const owner = storeGet('/route/params/user')
    const cluster = storeGet('/route/params/cluster')
    // watchDependency('model#/spec/tls/issuerRef/kind')
    // watchDependency('model#/metadata/namespace')
    const kind = getValue(model, '/spec/tls/issuerRef/kind')
    const namespace = getValue(model, '/metadata/namespace')

    if (kind === 'Issuer') {
      return getIssuer({ resource: 'issuers', namespace })
    } else if (kind === 'ClusterIssuer') {
      let presets = storeGet('/kubedbuiPresets') || {}
      if (!storeGet('/route/params/actions')) {
        try {
          const preset = await akp.resources.get({
            owner,
            cluster,
            group: 'charts.x-helm.dev',
            version: 'v1alpha1',
            resource: 'clusterchartpresets',
            name: 'kubedb-ui-presets',
          })
          presets = preset?.spec?.values?.spec
        } catch (e) {
          console.log(e)
          // '404' marks a cluster without presets.
          presets.status = e?.code === akp.Code.NotFound ? '404' : String(e?.code)
        }
      }
      let clusterIssuers = presets.admin?.clusterIssuers?.available || []
      if (presets.status === '404') {
        return getIssuer({ resource: 'clusterissuers' })
      }
      return clusterIssuers
    } else if (!kind) {
      commit('wizard/model$delete', '/spec/tls/issuerRef/name')
      return []
    }

    async function getIssuer(ref) {
      try {
        const list = await akp.resources.list({
          owner,
          cluster,
          group: 'cert-manager.io',
          version: 'v1',
          ...ref,
        })
        const resources = list?.items || []

        resources.map((item) => {
          const name = (item.metadata && item.metadata.name) || ''
          item.text = name
          item.value = name
          return true
        })
        return resources
      } catch (e) {
        console.log(e)
        return []
      }
    }
  }

  function initTlsOperation() {
    return 'update'
  }
  function onTlsOperationChange() {
    const tlsOperation = getValue(discriminator, '/tlsOperation')
    const rotate = !!getValue(model, '/spec/tls/rotateCertificates')
    const remove = !!getValue(model, '/spec/tls/remove')

    commit('wizard/model$delete', '/spec/tls')

    if (tlsOperation === 'rotate') {
      commit('wizard/model$update', {
        path: '/spec/tls/rotateCertificates',
        value: rotate,
      })
    } else if (tlsOperation === 'remove') {
      commit('wizard/model$update', {
        path: '/spec/tls/remove',
        value: remove,
      })
    }
  }

  function isTlsOptionDisabled(type) {
    const tlsEnabled = hasTlsField()

    return !tlsEnabled && (type === 'rotate' || type === 'remove')
  }

  function showIssuerRefAndCertificates() {
    const tlsOperation = getValue(discriminator, '/tlsOperation')
    // watchDependency('discriminator#/tlsOperation')
    const verd = tlsOperation !== 'remove' && tlsOperation !== 'rotate'

    return verd
  }

  function isIssuerRefRequired() {
    const hasTls = hasTlsField()
    return hasTls ? false : ''
  }

  function getRequestTypeFromRoute() {
    const isDbloading = isDbDetailsLoading()
    const { query } = route || {}
    const { requestType } = query || {}
    return isDbloading ? '' : requestType || ''
  }

  function isDbDetailsLoading() {
    // watchDependency('discriminator#/dbDetails')
    // watchDependency('model#/spec/proxyRef/name')
    const dbDetails = getValue(discriminator, '/dbDetails')
    const dbName = getValue(model, '/spec/proxyRef/name')

    return !dbDetails || !dbName
  }

  function setValueFromDbDetails(path, commitPath) {
    const retValue = getValue(discriminator, `/dbDetails${path}`)

    if (commitPath) {
      const tlsOperation = getValue(discriminator, '/tlsOperation')
      // computed called when tls fields is not visible
      if (commitPath.includes('/spec/tls') && tlsOperation !== 'update') return undefined

      // direct model update required for reusable element.
      // computed property is not applicable for reusable element
      commit('wizard/model$update', {
        path: commitPath,
        value: retValue,
        force: true,
      })
    }
    return retValue || undefined
  }

  function isMonitoringEnabled() {
    return !!getValue(discriminator, '/dbDetails/spec/monitor')
  }

  function getAliasOptions() {
    const aliases = ['server', 'client']

    if (isMonitoringEnabled()) {
      aliases.push('metrics-exporter')
    }

    return aliases
  }

  function isNamespaceDisabled() {
    const { namespace } = route.query || {}
    return !!namespace
  }

  function isDatabaseRefDisabled() {
    const { name } = route.params || {}
    return !!name
  }

  function onNamespaceChange() {
    commit('wizard/model$delete', '/spec/type')
  }

  function onDbChange() {
    commit('wizard/model$delete', '/spec/type')
    getDbDetails()
  }

  function setApplyToIfReady() {
    return 'IfReady'
  }

  function isVerticalScaleTopologyRequired(type, mode) {
    // watchDependency(`discriminator#/topologyKey`)
    // watchDependency(`discriminator#/topologyValue`)
    const path = `/spec/verticalScaling/${type}/topology`

    const key = String(getValue(model, `${path}/key`) ?? '').trim()
    const value = String(getValue(model, `${path}/value`) ?? '').trim()

    if (!key && !value) {
      commit('wizard/model$delete', path)
    }
    const missingPair = mode === 'key' ? !key && value : key && !value
    if (missingPair) {
      return mode === 'key'
        ? 'Key is required when Value is provided'
        : 'Value is required when Key is provided'
    }
  }

  function fetchAliasOptions() {
    return getAliasOptions ? getAliasOptions() : []
  }

  function disableAlias() {
    return !!(model && model.alias)
  }

  function getCurrentResources() {
    const dbDetails = getValue(discriminator, '/dbDetails')
    let resources = {}
    const containers = dbDetails?.spec?.podTemplate?.spec?.containers || []
    if (containers.length === 0) resources = dbDetails?.spec?.podTemplate?.spec?.resources || {}
    else {
      const kind = dbDetails?.kind
      const resource = containers.filter((ele) => ele.name === kind?.toLowerCase())
      resources = resource[0]?.resources || {}
    }

    return resources
  }

  function isReplicasValid() {
    const dbDetails = getValue(discriminator, '/dbDetails')
    const currentReplicas = dbDetails?.spec?.replicas
    const newReplicas = getValue(model, '/spec/horizontalScaling/member')

    if (currentReplicas === newReplicas) {
      return 'New replica count must be different from the current replica count.'
    }
    return false
  }

  function isMachineValid() {
    const resources = getCurrentResources()

    const selectedMachine = getValue(discriminator, '/machine')

    if (isCurrentMachine(resources, selectedMachine)) {
      return 'Resource limits are same as current machine configuration. Please select different resources or machine preset.'
    }
    return false
  }

  return {
    isReplicasValid,
    isMachineValid,
    fetchAliasOptions,
    disableAlias,
    isRancherManaged,
    getNamespaces,
    getDbs,
    getDbDetails,
    getDbVersions,
    getVersionInfo,
    isVersionEmpty,
    ifRequestTypeEqualsTo,
    onRequestTypeChange,
    initAuthSecretRefKind,
    isRotateAuthMode,
    initRotateAuthMode,
    onRotateAuthModeChange,
    initRotateAuthSecretName,
    getRotateAuthUsernameInfo,
    getRotateAuthSecrets,
    createRotateAuthSecret,
    cancelRotateAuthSecret,
    getDbTls,
    initNamespace,
    initDatabaseRef,
    showAndInitName,
    showAndInitNamespace,
    showAndInitDatabaseRef,
    showConfigureOpsrequestLabel,
    showAndInitOpsRequestType,
    hasTlsField,
    initIssuerRefApiGroup,
    getIssuerRefsName,
    initTlsOperation,
    onTlsOperationChange,
    isTlsOptionDisabled,
    showIssuerRefAndCertificates,
    isIssuerRefRequired,
    getRequestTypeFromRoute,
    isDbDetailsLoading,
    setValueFromDbDetails,
    getAliasOptions,
    isNamespaceDisabled,
    isDatabaseRefDisabled,
    onDbChange,
    onNamespaceChange,
    setApplyToIfReady,
    isVerticalScaleTopologyRequired,
    getMachines,
    setMachine,
    onMachineChange,
    setMySQLRules,
    onMySQLRulesChange,
    onMySQLUserReqTypeChange,
    showUserCreationField,
    showUserDeletionField,
    isTlsEnabled,
  }
}
