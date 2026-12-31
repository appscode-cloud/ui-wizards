const { axios, useOperator, store, useToast } = window.vueHelpers || {}

// ============================================================
// MACHINE PROFILES - Predefined Resource Configurations
// ============================================================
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

// ============================================================
// DRUID NODE TYPES
// ============================================================
const druidNodeTypes = [
  'coordinators',
  'overlords',
  'brokers',
  'routers',
  'historicals',
  'middleManagers',
]

let allowScaling = false
let storageClassName = ''
let machinesFromPreset = []
let secretArray = []
const configSecretKeys = [
  'brokers.properties',
  'coordinators.properties',
  'historicals.properties',
  'middleManagers.properties',
  'routers.properties',
  'common.runtime.properties',
]

export const useFunc = (model, { akp } = {}) => {
  const route = store.state?.route
  const toast = useToast()

  const { getValue, storeGet, discriminator, setDiscriminatorValue, commit } = useOperator(
    model,
    store.state,
  )

  // Initialize on load
  showAndInitOpsRequestType()

  // ============================================================
  // CORE UTILITY FUNCTIONS
  // ============================================================

  function isRancherManaged() {
    const managers = storeGet('/cluster/clusterDefinition/result/clusterManagers')
    const found = managers.find((item) => item === 'Rancher')
    return !!found
  }

  // ============================================================
  // NAMESPACE & DATABASE RESOURCE FUNCTIONS
  // ============================================================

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

    const list = await akp.resources.list({
      owner,
      cluster,
      group: 'kubedb.com',
      version: 'v1alpha2',
      resource: 'druids',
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
    const name = storeGet('/route/params/name') || getValue(model, '/spec/databaseRef/name')
    const version = storeGet('/route/params/version')

    if (namespace && name) {
      try {
        const db = await akp.resources.get({
          owner,
          cluster,
          group: 'kubedb.com',
          version,
          resource: 'druids',
          namespace,
          name,
        })
        setDiscriminatorValue('/dbDetails', db || {})

        if (route.params.actions === 'scale-storage') {
          storageClassName = db?.spec?.topology?.historicals?.storage?.storageClassName || ''
          if (storageClassName) {
            try {
              const storageClass = await akp.resources.get({
                owner,
                cluster,
                group: 'storage.k8s.io',
                version: 'v1',
                resource: 'storageclasses',
                name: storageClassName,
              })
              allowScaling = storageClass?.allowVolumeExpansion || false
            } catch (e) {
              console.log(e)
              // Could not read the storage class; don't block the user on an unknown.
              allowScaling = true
            }
          } else {
            // No explicit storage class on the database (default class in use),
            // so allowVolumeExpansion can't be resolved here.
            allowScaling = true
          }
          commit('wizard/temp$update', {
            path: '/preview/disabled',
            value: !allowScaling,
          })
        }

        return db || {}
      } catch (e) {
        console.log(e)
        return {}
      }
    } else return {}
  }

  function isTlsEnabled(type) {
    const selectedOpsType = getValue(discriminator, '/tlsOperation')
    return selectedOpsType === type
  }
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
      const presetVersions = presets.admin?.databases?.Druid?.versions?.available || []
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
        resource: 'druidversions',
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

      const filteredDruidVersions = sortedVersions.filter((item) => {
        if (limit === '0.0')
          return (
            !item.spec?.deprecated &&
            (presets.status === '404' ||
              presetVersions.length === 0 ||
              presetVersions.includes(item.metadata?.name)) &&
            versionCompare(item.spec?.version, ver) >= 0
          )
        else if (!limit.match(/^(>=|<=|>|<)/))
          return (
            !item.spec?.deprecated &&
            (presets.status === '404' ||
              presetVersions.length === 0 ||
              presetVersions.includes(item.metadata?.name)) &&
            item.spec?.version === limit
          )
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
      const versionsToShow = filteredDruidVersions.length
        ? filteredDruidVersions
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

  function versionCompare(v1, v2) {
    const arr1 = v1.split('.').map(Number)
    const arr2 = v2.split('.').map(Number)

    for (let i = 0; i < Math.max(arr1.length, arr2.length); i++) {
      const num1 = arr1[i] || 0
      const num2 = arr2[i] || 0

      if (num1 > num2) return 1
      if (num1 < num2) return -1
    }
    return 0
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

  function initNamespace() {
    const { namespace } = route.query || {}
    return namespace || null
  }

  function initDatabaseRef() {
    // watchDependency('model#/metadata/namespace')
    const { name } = route.params || {}
    return name
  }

  function onDbChange() {
    commit('wizard/model$delete', '/spec/type')
    getDbDetails()
  }

  // ============================================================
  // OPSREQUEST TYPE FUNCTIONS
  // ============================================================

  function getRequestTypeFromRoute() {
    const isDbloading = isDbDetailsLoading()
    const { query } = route || {}
    const { requestType } = query || {}
    return isDbloading ? '' : requestType || ''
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

  function isVersionEmpty() {
    const val = getValue(discriminator, '/filteredVersion')
    const status = getValue(discriminator, '/filteredVersionStatus')
    return val.length === 0 && status === 'success'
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

  function ifRequestTypeEqualsTo(type) {
    const selectedType = getValue(model, '/spec/type')
    // watchDependency('model#/spec/type')
    return selectedType === type
  }

  function asDatabaseOperation() {
    return !!route.params.actions
  }

  function generateOpsRequestNameForClusterUI() {
    const dbName = getValue(model, '/spec/databaseRef/name')
    const selectedType = getValue(model, '/spec/type')
    const lowerType = selectedType ? String(selectedType).toLowerCase() : ''
    const resources = route.params.resource || ''
    const resource = resources.slice(0, -1)
    const opsName = dbName ? dbName : resource
    return `${opsName}-${Math.floor(Date.now() / 1000)}${lowerType ? '-' + lowerType : ''}`
  }

  function showAndInitName() {
    // watchDependency('model#/spec/type')
    // watchDependency('model#/spec/databaseRef/name')
    const ver = asDatabaseOperation()
    const selectedType = getValue(model, '/spec/type')
    const lowerType = selectedType ? String(selectedType).toLowerCase() : ''

    if (ver) {
      commit('wizard/model$update', {
        path: '/metadata/name',
        value: `${route.params.name}-${Math.floor(Date.now() / 1000)}-${lowerType}`,
        force: true,
      })
    } else {
      commit('wizard/model$update', {
        path: '/metadata/name',
        value: generateOpsRequestNameForClusterUI(),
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
        path: '/spec/databaseRef/name',
        value: `${route.params.name}`,
        force: true,
      })
    }
    return !ver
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
      const opstype = match ? match[2] : ''
      commit('wizard/model$update', {
        path: '/spec/type',
        value: opMap[opstype],
        force: true,
      })
    }
    return !ver
  }

  function showConfigureOpsrequestLabel() {
    return !asDatabaseOperation()
  }

  function isNamespaceDisabled() {
    const { namespace } = route.query || {}
    return !!namespace
  }

  function isDatabaseRefDisabled() {
    const { name } = route.params || {}
    return !!name
  }

  function isDbDetailsLoading() {
    // watchDependency('discriminator#/dbDetails')
    // watchDependency('model#/spec/databaseRef/name')
    const dbDetails = getValue(discriminator, '/dbDetails')
    const dbName = getValue(model, '/spec/databaseRef/name')
    return !dbDetails || !dbName
  }

  // ============================================================
  // DATABASE TYPE FUNCTIONS (Druid-specific)
  // ============================================================

  function getDbType() {
    // watchDependency('discriminator#/dbDetails')
    const dbDetails = getValue(discriminator, '/dbDetails')
    const { spec } = dbDetails || {}
    const { topology } = spec || {}

    if (topology) {
      return 'topology'
    } else {
      return 'combined'
    }
  }

  function ifDbTypeEqualsTo(type, mode, section) {
    // watchDependency('discriminator#/dbDetails')
    const dbDetails = getValue(discriminator, '/dbDetails')
    const { spec } = dbDetails || {}
    const { topology } = spec || {}

    if (mode === 'topology') {
      // For topology mode, check if the specific node type exists
      const hasTopology = !!(topology && topology[type])

      // Clear unused combined configurations when in topology mode
      if (hasTopology && section) {
        clearOpsReqSpec(getValue, commit, type, section)
      }

      return hasTopology
    }

    return false
  }

  function clearOpsReqSpec(getValue, commit, type, opsReqType) {
    if (
      opsReqType === 'verticalScaling' ||
      opsReqType === 'horizontalScaling' ||
      opsReqType === 'volumeExpansion' ||
      opsReqType === 'configuration'
    ) {
      const dbType = getDbType()

      if (dbType === 'topology') {
        // Clear combined mode configurations
        commit('wizard/model$delete', `/spec/${opsReqType}/node`)

        // Clear other topology node types except the current one
        druidNodeTypes.forEach((nodeType) => {
          if (nodeType !== type) {
            commit('wizard/model$delete', `/spec/${opsReqType}/${nodeType}`)
          }
        })
      } else if (dbType === 'combined') {
        // Clear all topology-specific configurations
        druidNodeTypes.forEach((nodeType) => {
          commit('wizard/model$delete', `/spec/${opsReqType}/${nodeType}`)
        })
      }
    }
  }

  // ============================================================
  // MACHINE PROFILE FUNCTIONS
  // ============================================================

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
    const resources = getCurrentResources(type)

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
    const resources = getCurrentResources(type)

    const annotations = dbDetails?.metadata?.annotations || {}
    const instance = annotations['kubernetes.io/instance-type']
    let parsedInstance = {}
    try {
      if (instance) parsedInstance = JSON.parse(instance)
    } catch (e) {
      console.log(e)
      parsedInstance = {}
    }
    const machine = parsedInstance[type] || 'custom'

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
    const selectedMachine = getValue(discriminator, `/machine-${type}`) || {}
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

    // Update metadata.annotations
    const annotations = getValue(model, '/metadata/annotations') || {}
    const instance = annotations['kubernetes.io/instance-type']
    let parsedInstance = {}
    try {
      if (instance) parsedInstance = JSON.parse(instance)
    } catch (e) {
      console.log(e)
      parsedInstance = {}
    }
    parsedInstance[type] = selectedMachine.machine
    annotations['kubernetes.io/instance-type'] = JSON.stringify(parsedInstance)

    if (machinesFromPreset.length)
      commit('wizard/model$update', {
        path: '/metadata/annotations',
        value: annotations,
        force: true,
      })

    if (parsedInstance && Object.keys(parsedInstance).length === 0)
      commit('wizard/model$delete', '/metadata/annotations')
  }

  function setValueFromDbDetails(watchPath, commitPath) {
    // watchDependency(`discriminator#${watchPath}`)
    const retValue = getValue(discriminator, `/dbDetails${watchPath}`)

    if (commitPath) {
      const tlsOperation = getValue(discriminator, '/tlsOperation')
      if (commitPath.includes('/spec/tls') && tlsOperation !== 'update') return undefined

      commit('wizard/model$update', {
        path: commitPath,
        value: retValue,
        force: true,
      })
    }
    return retValue || undefined
  }

  // ============================================================
  // VERTICAL SCALING FUNCTIONS
  // ============================================================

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

  // ============================================================
  // VOLUME EXPANSION FUNCTIONS
  // ============================================================

  function isScalingDisabled() {
    if (route.params.actions !== 'scale-storage') return false
    return allowScaling === false
  }

  function isScalingEnabled() {
    if (route.params.actions !== 'scale-storage') return true
    return allowScaling
  }

  function loadwarning() {
    return `Warning: The storage class "${storageClassName}" has allowVolumeExpansion set to false, so volume expansion is not supported for this database.`
  }

  function checkVolume(currentVolPath, newVolPath) {
    // watchDependency(`discriminator#${currentVolPath}`)
    // watchDependency(`model#${newVolPath}`)

    const volume = getValue(discriminator, `/dbDetails${currentVolPath}`)
    const input = getValue(model, newVolPath)

    try {
      const sizeInBytes = parseSize(volume ?? 0)
      const inputSizeInBytes = parseSize(input)

      if (inputSizeInBytes >= sizeInBytes) return
      else return 'Cannot expand to lower volume!'
    } catch (err) {
      return err.message || 'Invalid'
    }
  }

  function parseSize(sizeStr) {
    const units = {
      '': 1,
      K: 1e3,
      M: 1e6,
      G: 1e9,
      T: 1e12,
      P: 1e15,
      E: 1e18,
      Ki: 1024,
      Mi: 1024 ** 2,
      Gi: 1024 ** 3,
      Ti: 1024 ** 4,
      Pi: 1024 ** 5,
      Ei: 1024 ** 6,
    }

    const match = String(sizeStr).match(/^([0-9]+(?:\.[0-9]*)?)\s*([A-Za-z]*)$/)
    if (!match) throw new Error('Invalid size format')

    const value = parseFloat(match[1])
    const unit = match[2]

    if (!(unit in units))
      throw new Error('Unrecognized unit. Available units are K, Ki, M, Mi, G, Gi etc')

    return value * units[unit]
  }

  // ============================================================
  // CONFIGURATION FUNCTIONS
  // ============================================================

  // Fetch and store database Infos
  // for secret configurations in reconfigure
  let configSecrets = []
  let secretConfigData = []
  let existingSecrets = []
  let databaseInfoResponse = {}

  async function fetchConfigSecrets() {
    const owner = storeGet('/route/params/user')
    const cluster = storeGet('/route/params/cluster')
    const namespace = getValue(model, '/metadata/namespace')
    // watchDependency('model#/metadata/namespace')

    const name = getValue(model, '/spec/databaseRef/name')
    const dbGroup = getValue(model, '/route/params/group')
    const dbKind = getValue(store.state, '/resource/definition/result/kind')

    try {
      const configuration = await akp.resources.getDatabaseConfiguration({
        owner,
        cluster,
        namespace,
        name: `${name}~${dbKind}.${dbGroup}`,
        params: { keys: ['*.properties'].join(',') },
      })
      databaseInfoResponse = configuration?.response || {}
      configSecrets = configuration?.response?.availableSecrets || []
      secretConfigData = configuration?.response?.configurations || []
    } catch (e) {
      console.log(e)
    }

    // Fetching all existing secrets
    try {
      const secrets = await akp.resources.list({
        owner,
        cluster,
        group: 'core',
        version: 'v1',
        resource: 'secrets',
      })
      secrets?.items.forEach((item) => {
        if (item.metadata?.name) {
          existingSecrets.push(item.metadata.name)
        }
      })
    } catch (e) {
      console.log(e)
    }
  }

  function getCurrentConfig() {
    const currentConfig = databaseInfoResponse?.appliedConfig ?? ''
    return currentConfig
  }

  async function getConfigSecrets(type) {
    type = type ? type + '/' : ''
    const secretStatus = getValue(discriminator, `${type}createSecret/status`)
    if (secretStatus === 'success') {
      await fetchConfigSecrets()
    }
    const mappedSecrets = configSecrets.map((item) => {
      return { text: item, value: item }
    })
    // mappedSecrets.push({ text: '+ Create a new Secret', value: 'Create' })
    return mappedSecrets
  }

  async function getConfigSecretsforAppyConfig() {
    const secrets = secretConfigData.map((item) => {
      return { text: item.componentName, value: item.componentName }
    })
    return secrets
  }

  async function createNewConfigSecret(type) {
    type = type ? type + '/' : ''
    const { user, cluster } = route.params
    const namespace = storeGet('/route/query/namespace') || getValue(model, '/metadata/namespace')
    const secretName = getValue(discriminator, `${type}createSecret/name`)
    const secretData = getValue(discriminator, `${type}createSecret/data`)
    const secretDataObj = Object.fromEntries(secretData.map((item) => [item.key, item.value]))

    // Check uniqueness of secret name
    if (existingSecrets.includes(secretName)) {
      toast.error('A secret with this name already exists. Please choose another name.', {
        timeout: 8000,
      })
      return false
    }

    try {
      await akp.resources.create({
        owner: user,
        cluster,
        group: 'core',
        version: 'v1',
        resource: 'secrets',
        namespace,
        object: {
          apiVersion: 'v1',
          stringData: secretDataObj,
          kind: 'Secret',
          metadata: {
            name: secretName,
            namespace: namespace,
          },
          type: 'Opaque',
        },
      })
      commit('wizard/temp$update', {
        path: `${type}createSecret/status`,
        value: 'success',
      })
      commit('wizard/temp$update', {
        path: `${type}createSecret/onClick`,
        value: false,
      })
      commit('wizard/temp$update', {
        path: `${type}createSecret/lastCreatedSecret`,
        value: secretName,
      })
      toast.success(
        'Secret created successfully. Select the newly created secret from the dropdown menu.',
        { timeout: 5000 },
      )
    } catch (error) {
      const errMsg = decodeError(error, 'Failed to create secret')
      toast.error(errMsg, { timeout: 5000 })
      cancelCreateSecret()
    }
    return true
  }

  function decodeError(msg, defaultMsg) {
    if (typeof msg === 'string') {
      return msg || defaultMsg
    }
    return msg.rawMessage || (msg.status && msg.status.status) || defaultMsg
  }

  function onClickCreateSecret(type) {
    type = type ? type + '/' : ''
    commit('wizard/temp$update', {
      path: `${type}createSecret/onClick`,
      value: true,
    })
  }

  function isCreateSecret(type) {
    type = type ? type + '/' : ''
    const onClicked = getValue(discriminator, `${type}createSecret/onClick`)

    if (onClicked) {
      commit('wizard/temp$update', {
        path: `${type}createSecret/status`,
        value: 'pending',
      })
    }
    return onClicked
  }

  function isNotCreateSecret(type) {
    type = type ? type + '/' : ''
    return (
      !isCreateSecret(type) && isValueExist('model', `/spec/configuration/${type}configSecret/name`)
    )
  }

  function onCreateSecretChange(type) {
    type = type ? type + '/' : ''
    const secretStatus = getValue(discriminator, `${type}createSecret/status`)
    if (secretStatus === 'cancelled' || secretStatus === 'pending') return ''
    else if (secretStatus === 'success') {
      const name = getValue(discriminator, `${type}createSecret/lastCreatedSecret`)

      const configFound = configSecrets.find((item) => item === name)
      return configFound ? { text: name, value: name } : ''
    }
  }

  function cancelCreateSecret(type) {
    type = type ? type + '/' : ''
    commit('wizard/temp$delete', `${type}createSecret/name`)
    commit('wizard/temp$delete', `${type}createSecret/data`)
    commit('wizard/temp$update', {
      path: `${type}createSecret/status`,
      value: 'cancelled',
    })
    commit('wizard/temp$update', {
      path: `${type}createSecret/onClick`,
      value: false,
    })
  }

  async function onApplyconfigChange(type) {
    type = type ? type + '/' : ''
    const configValue = getValue(discriminator, `${type}applyConfig`)

    if (!configValue) {
      commit('wizard/model$delete', `/spec/configuration/${type}applyConfig`)
      return
    }
    const tempConfigObj = {}
    configValue.forEach((item) => {
      if (item.name && item.content) {
        tempConfigObj[item.name] = item.content
      }
    })
    if (Object.keys(tempConfigObj).length === 0) {
      commit('wizard/model$delete', `/spec/configuration/${type}applyConfig`)
      return
    }
    commit('wizard/model$update', {
      path: `/spec/configuration/${type}applyConfig`,
      value: tempConfigObj,
    })
  }

  function setApplyConfig(type) {
    type = type ? type + '/' : ''
    const configPath = `/${type}selectedConfiguration`
    const selectedConfig = getValue(discriminator, configPath)
    if (!selectedConfig) {
      return [{ name: '', content: '' }]
    }
    const applyconfigData = secretConfigData.find((item) => {
      if (item.componentName === selectedConfig) {
        return item
      }
    })
    const { applyConfig } = applyconfigData ?? {}
    const configObj = []

    if (applyConfig) {
      Object.keys(applyConfig).forEach((fileName) => {
        configObj.push({
          name: fileName,
          content: applyConfig[fileName],
        })
      })
    }
    configSecretKeys.forEach((key) => {
      if (!configObj.find((item) => item.name === key)) {
        configObj.push({ name: key, content: '' })
      }
    })
    return configObj
  }

  function onRemoveConfigChange(type) {
    type = type ? type + '/' : ''
    const configPath = `/${type}selectedConfigurationRemove`
    const selectedConfig = getValue(discriminator, configPath)

    if (!selectedConfig) {
      commit('wizard/model$delete', `/spec/configuration/${type}removeCustomConfig`)
      return
    }
    commit('wizard/model$update', {
      path: `/spec/configuration/${type}removeCustomConfig`,
      value: true,
    })
  }
  // TODO: Remove multi editor pannel functionalities from remove section in reconfig ops
  // when current configuration (appliedConfig) is set to databaseConfiguration api

  function getConfigData(type) {
    type = type ? type + '/' : ''
    const selectedConfig = getValue(discriminator, `/${type}selectedConfigurationRemove`)
    const configuration = secretConfigData.find((item) => item.componentName === selectedConfig)

    return configuration?.data
  }

  function ifConfigExist(type) {
    return !!getConfigData(type)
  }

  function setRemoveConfig(type) {
    const configData = getConfigData(type)

    if (!configData) {
      return [{ name: '', content: '' }]
    }
    const configObj = []
    // Decode base64 and format as array of objects with name and content
    Object.keys(configData).forEach((fileName) => {
      try {
        // Decode base64 string
        const decodedString = atob(configData[fileName])
        configObj.push({
          name: fileName,
          content: decodedString,
        })
      } catch (e) {
        console.error(`Error decoding ${fileName}:`, e)
        configObj.push({
          name: fileName,
          content: configData[fileName], // Fallback to original if decode fails
        })
      }
    })
    return configObj
  }

  async function onNewConfigSecretChange(type) {
    type = type ? type + '/' : ''
    const path = `/spec/configuration/${type}configSecret/name`
    const selectedSecret = getValue(model, path)

    if (!selectedSecret) {
      commit('wizard/model$delete', `/spec/configuration/${type}configSecret`)
      return [{ name: '', content: '' }]
    }
    if (selectedSecret === 'Create') return [{ name: '', content: '' }]

    const owner = storeGet('/route/params/user')
    const cluster = storeGet('/route/params/cluster')
    const namespace = storeGet('/route/query/namespace') || getValue(model, '/metadata/namespace')

    try {
      // Fetch the secret data from API
      const secret = await akp.resources.get({
        owner,
        cluster,
        group: 'core',
        version: 'v1',
        resource: 'secrets',
        namespace,
        name: selectedSecret,
      })

      const secretData = secret?.data || {}
      const configObj = []

      // Decode base64 and format as array of objects with name and content
      Object.keys(secretData).forEach((fileName) => {
        try {
          // Decode base64 string
          const decodedString = atob(secretData[fileName])
          configObj.push({
            name: fileName,
            content: decodedString,
          })
        } catch (e) {
          console.error(`Error decoding ${fileName}:`, e)
          configObj.push({
            name: fileName,
            content: secretData[fileName], // Fallback to original if decode fails
          })
        }
      })

      return configObj
    } catch (e) {
      console.error('Error fetching secret:', e)
      return [{ name: '', content: '' }]
    }
  }

  function onSelectedSecretChange(index) {
    const secretData = getValue(discriminator, 'createSecret/data') || []
    const selfSecrets = secretData.map((item) => item.key)

    const remainingSecrets = configSecretKeys.filter((item) => !selfSecrets.includes(item))

    const selfKey = getValue(discriminator, `createSecret/data/${index}/key`)
    if (selfKey) {
      remainingSecrets.push(selfKey)
    }
    const resSecret = remainingSecrets.map((item) => {
      return { text: item, value: item }
    })
    return resSecret
  }

  /**
   * Generate URL for creating a new secret in the console
   * @returns {String} URL to secret creation page
   */
  /**
   * Display the name of the currently selected config secret
   * @param {Object} params - Function parameters
   * @param {String} type - Node type (optional, Druid doesn't use it)
   * @returns {String} Message indicating selected secret
   */
  /**
   * Get the YAML representation of the selected config secret's data
   * @param {Object} params - Function parameters
   * @param {String} type - Node type (optional, Druid doesn't use it)
   * @returns {String} YAML formatted secret data
   */
  function getSelectedConfigSecretValue(type) {
    // Druid doesn't use type-specific paths, just /spec/configuration/configSecret/name
    const path = type
      ? `/spec/configuration/${type}/configSecret/name`
      : `/spec/configuration/configSecret/name`
    // watchDependency(`model#${path}`)
    const selectedSecret = getValue(model, path)
    let data
    secretArray.forEach((item) => {
      if (item.value === selectedSecret) {
        data = objectToYaml(item.data).trim() || 'No Data Found'
      }
    })
    return data || 'No Data Found'
  }

  /**
   * Convert a JavaScript object to YAML format string
   * @param {Object|Array|*} obj - Object to convert
   * @param {Number} indent - Current indentation level
   * @returns {String} YAML formatted string
   */
  function objectToYaml(obj, indent = 0) {
    if (obj === null || obj === undefined) return 'null'
    if (typeof obj !== 'object') return JSON.stringify(obj)

    const spaces = '  '.repeat(indent)

    if (Array.isArray(obj)) {
      return obj
        .map((item) => `${spaces}- ${objectToYaml(item, indent + 1).trimStart()}`)
        .join('\n')
    }

    return Object.keys(obj)
      .map((key) => {
        const value = obj[key]
        const keyLine = `${spaces}${key}:`

        if (value === null || value === undefined) {
          return `${keyLine} null`
        }

        if (typeof value === 'object') {
          const nested = objectToYaml(value, indent + 1)
          return `${keyLine}\n${nested}`
        }

        if (typeof value === 'string') {
          return `${keyLine} "${value}"`
        }

        return `${keyLine} ${value}`
      })
      .join('\n')
  }

  /**
   * Set the selected config secret name in the model
   * @param {Object} params - Function parameters
   * @param {String} value - Secret name to set
   * @param {String} type - Node type (e.g., 'brokers', 'historicals')
   */
  /**
   * Alternative function to get config secret data (MongoDB pattern)
   * Similar to getSelectedConfigSecretValue but with different naming
   * @param {Object} params - Function parameters
   * @param {String} type - Node type
   * @returns {String} YAML formatted secret data
   */
  // ============================================================
  // RECONFIGURATION FUNCTIONS
  // ============================================================

  function ifReconfigurationTypeEqualsTo(value, property) {
    let path = '/reconfigurationType'
    if (property) path += `-${property}`
    const reconfigurationType = getValue(discriminator, path)
    const watchPath = `discriminator#${path}`
    // watchDependency(watchPath)
    return reconfigurationType === value
  }

  // ============================================================
  // TLS FUNCTIONS
  // ============================================================

  function getDbTls() {
    // watchDependency('discriminator#/dbDetails')
    const dbDetails = getValue(discriminator, '/dbDetails')
    const { spec } = dbDetails || {}
    return spec?.tls || undefined
  }

  function hasTlsField() {
    const tls = getDbTls()
    return !!tls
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

  function showIssuerRefAndCertificates() {
    // watchDependency('discriminator#/tlsOperation')
    const tlsOperation = getValue(discriminator, '/tlsOperation')
    const verd = tlsOperation !== 'remove' && tlsOperation !== 'rotate'
    return verd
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

  function isIssuerRefRequired() {
    const hasTls = hasTlsField()
    return hasTls ? false : ''
  }

  function fetchAliasOptions() {
    return getAliasOptions ? getAliasOptions() : []
  }

  function disableAlias() {
    return !!(model && model.alias)
  }

  function setApplyToIfReady() {
    return 'IfReady'
  }

  function isReplicasValid(type) {
    let currentReplicas = getValue(discriminator, `/dbDetails/spec/topology/${type}/replicas`)
    let newReplicas = getValue(model, `/spec/horizontalScaling/topology/${type}`)
    if (!newReplicas) return
    const replicaTypes = [
      'brokers',
      'historicals',
      'middleManagers',
      'coordinators',
      'overlords',
      'routers',
    ]

    for (let i = 0; i < replicaTypes.length; i++) {
      if (type === replicaTypes[i]) {
        if (newReplicas < 1) {
          return 'Replica count must be at least 1.'
        }
      }
      let tempCur = getValue(discriminator, `/dbDetails/spec/topology/${replicaTypes[i]}/replicas`)
      let tempNew = getValue(model, `/spec/horizontalScaling/topology/${replicaTypes[i]}`)

      if (tempNew && tempCur !== tempNew) {
        return false
      }
    }
    // if (currentReplicas === newReplicas) {
    //   return 'New replica count must be different from the current replica count.'
    // }
    return 'New replica count must be different from the current replica count.'
  }

  function isMachineValid(type) {
    const dbDetails = getValue(discriminator, '/dbDetails')
    const resources = getCurrentResources(type)
    const selectedMachine = getValue(discriminator, `/machine-${type}`)

    if (isCurrentMachine(resources, selectedMachine)) {
      return 'Resource limits are same as current machine configuration. Please select different resources or machine preset.'
    }
    return false
  }

  function getCurrentResources(type) {
    const dbDetails = getValue(discriminator, '/dbDetails')
    const isTopology = !!dbDetails?.spec?.topology

    const spec = isTopology
      ? dbDetails?.spec?.topology?.[type]?.podTemplate?.spec
      : dbDetails?.spec?.podTemplate?.spec

    const containers = spec?.containers ?? []

    if (containers.length === 0) {
      return spec?.resources ?? {}
    }
    const kind = dbDetails?.kind?.toLowerCase()
    return containers.find((container) => container.name === kind)?.resources ?? {}
  }

  function isValueExist(type, path) {
    const source = type === 'model' ? model : discriminator
    return !!getValue(source, path)
  }

  // ============================================================
  // RETURN ALL EXPORTED FUNCTIONS
  // ============================================================

  return {
    // Core utility functions
    isRancherManaged,

    // Namespace & database resource functions
    getNamespaces,
    getDbs,
    getDbDetails,
    getDbVersions,
    initNamespace,
    initDatabaseRef,
    onDbChange,

    // OpsRequest type functions
    getRequestTypeFromRoute,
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
    ifRequestTypeEqualsTo,
    showAndInitName,
    showAndInitNamespace,
    showAndInitDatabaseRef,
    showAndInitOpsRequestType,
    showConfigureOpsrequestLabel,
    isNamespaceDisabled,
    isDatabaseRefDisabled,
    isDbDetailsLoading,
    isVersionEmpty,
    getVersionInfo,

    // Database type functions
    getDbType,
    getDbTls,
    ifDbTypeEqualsTo,
    clearOpsReqSpec,

    // Machine profile functions
    getMachines,
    setMachine,
    onMachineChange,
    setValueFromDbDetails,

    // Vertical scaling functions
    isVerticalScaleTopologyRequired,
    isMachineValid,

    // Horizontal scaling functions
    isReplicasValid,

    // Volume expansion functions
    checkVolume,
    parseSize,
    loadwarning,
    isScalingDisabled,
    isScalingEnabled,

    // Configuration functions
    getConfigSecrets,
    getSelectedConfigSecretValue,
    onApplyconfigChange,
    fetchConfigSecrets,
    getConfigSecretsforAppyConfig,
    createNewConfigSecret,
    decodeError,
    isCreateSecret,
    onClickCreateSecret,
    isNotCreateSecret,
    onCreateSecretChange,
    cancelCreateSecret,
    setApplyConfig,
    onRemoveConfigChange,
    ifConfigExist,
    setRemoveConfig,
    onNewConfigSecretChange,
    onSelectedSecretChange,

    // Reconfiguration functions
    ifReconfigurationTypeEqualsTo,

    // TLS functions
    hasTlsField,
    getAliasOptions,
    showIssuerRefAndCertificates,
    initIssuerRefApiGroup,
    getIssuerRefsName,
    initTlsOperation,
    onTlsOperationChange,
    isTlsOptionDisabled,
    isIssuerRefRequired,
    fetchAliasOptions,
    disableAlias,

    // Helper functions
    setApplyToIfReady,
    objectToYaml,

    // Additional helper functions
    isTlsEnabled,
    getCurrentConfig,
    isValueExist,
  }
}
