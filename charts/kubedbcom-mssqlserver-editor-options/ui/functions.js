const { ref, computed, watch, useOperator, store } = window.vueHelpers || {}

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

const modeDetails = {
  Standalone: {
    description: 'Single node MSSQLServer without high availability',
    text: 'Standalone',
  },
  Topology: {
    description: 'Configure your MSSQLServer Availability group',
    text: 'Availability Group',
  },
}

export const useFunc = (model, { akp } = {}) => {
  const { getValue, setDiscriminatorValue, commit, storeGet, discriminator } = useOperator(
    model,
    store.state,
  )

  setDiscriminatorValue('bundleApiLoaded', false)
  setDiscriminatorValue('customPid', '')
  setDiscriminatorValue('pid', '')
  setDiscriminatorValue('configDatabase', false)
  setDiscriminatorValue('createAuthSecret', false)
  setDiscriminatorValue('recovery', false)
  setDiscriminatorValue('referSecret', false)
  setDiscriminatorValue('refDBName', '')
  setDiscriminatorValue('refNamespace', '')
  setDiscriminatorValue('backup', false)
  setDiscriminatorValue('monitoring', false)

  function isEqualToModelPathValue(value, modelPath) {
    const modelPathValue = getValue(model, modelPath)
    // watchDependency('model#' + modelPath)
    return modelPathValue === value
  }

  function showStorageSizeField() {
    const modelPathValue = getValue(model, '/spec/mode')
    // watchDependency('model#/spec/mode')
    const validType = ['Standalone', 'Topology']
    return validType.includes(modelPathValue)
  }

  function onModeChange() {
    const dbMode = getValue(model, '/spec/mode')
    commit('wizard/model$update', {
      path: '/spec/replicas',
      value: dbMode === 'Topology' ? 3 : 1,
      force: true,
    })
  }

  let array = []
  function getMachineListForOptions() {
    const machinesFromPreset = getValue(model, '/spec/admin/machineProfiles/machines')
    const available = getValue(model, '/spec/admin/machineProfiles/available')

    if (available.length) {
      array = available.map((machine) => {
        if (machine === 'custom') return { text: machine, value: machine }
        else {
          let subText = '',
            text = ''
          const machineData = machinesFromPreset.find((val) => val.id === machine)
          if (machineData) {
            subText = `CPU: ${machineData.limits.cpu}, Memory: ${machineData.limits.memory}`
            text = machineData.name ? machineData.name : machineData.id
          }
          return { text, subText, value: machine }
        }
      })
    } else {
      array = machineList
        .map((machine) => {
          if (machine === 'custom') return { text: machine, value: machine }
          const subText = `CPU: ${machines[machine].resources.limits.cpu}, Memory: ${machines[machine].resources.limits.memory}`
          const text = machine
          return { text, subText, value: machine }
        })
        .filter((val) => !!val)
    }
    return array
  }

  function setLimits(resource, type) {
    const path = type ? `/spec/${type}/podResources/machine` : '/spec/podResources/machine'
    // watchDependency(`model#${path}`)
    const selectedMachine = getValue(model, path) || 'custom'
    const reqCommitPath = type
      ? `/spec/${type}/podResources/resources/limits/${resource}`
      : `/spec/podResources/resources/limits/${resource}`
    const comparePath = type
      ? `/spec/${type}/podResources/resources/requests/${resource}`
      : `/spec/podResources/resources/requests/${resource}`

    const resourceValue = getValue(model, comparePath)
    const machinesFromPreset = getValue(model, '/spec/admin/machineProfiles/machines')
    const available = getValue(model, '/spec/admin/machineProfiles/available')

    let cpu = '',
      memory = ''
    if (available.length && selectedMachine !== 'custom') {
      const machineData = machinesFromPreset.find((val) => val.id === selectedMachine)
      if (machineData) {
        cpu = machineData.limits.cpu
        memory = machineData.limits.memory
      }
    } else {
      if (selectedMachine === 'custom') {
        cpu = resourceValue
        memory = resourceValue
      } else {
        cpu = machines[selectedMachine].resources.limits.cpu
        memory = machines[selectedMachine].resources.limits.memory
      }
    }

    if (resource === 'memory') {
      commit('wizard/model$update', {
        path: reqCommitPath,
        value: memory,
        force: true,
      })
      commit('wizard/model$update', {
        path: comparePath,
        value: memory,
        force: true,
      })
      return memory
    } else {
      commit('wizard/model$update', {
        path: reqCommitPath,
        value: cpu,
        force: true,
      })
      commit('wizard/model$update', {
        path: comparePath,
        value: cpu,
        force: true,
      })
      return cpu
    }
  }

  function setRequests(resource, type) {
    const modelPath = type
      ? `/spec/${type}/podResources/resources/requests/${resource}`
      : `/spec/podResources/resources/requests/${resource}`
    const val = getValue(model, modelPath)
    const commitPath = type
      ? `/spec/${type}/podResources/resources/limits/${resource}`
      : `/spec/podResources/resources/limits/${resource}`

    const fullpath = type ? `/spec/${type}/podResources/machine` : `/spec/podResources/machine`
    const modelPathValue = getValue(model, fullpath)

    commit('wizard/model$update', {
      path: commitPath,
      value: val,
      force: true,
    })

    if (!modelPathValue) return
    if (modelPathValue === 'custom') return val

    let commitCpuMemory, ModelPathValue
    if (resource && type) {
      const fullPath = `/spec/${type}/podResources/machine`
      ModelPathValue = getValue(model, fullPath)
      commitCpuMemory = `spec/${type}/podResources/resources/requests/${resource}`
    } else {
      const fullPath = `/spec/podResources/machine`
      ModelPathValue = getValue(model, fullPath)
      commitCpuMemory = `spec/podResources/resources/requests/${resource}`
    }
    let cpuMemoryValue
    array.forEach((item) => {
      if (item.value === ModelPathValue) {
        // Parse subText like "CPU: 2, Memory: 2Gi"
        const subText = item.subText || ''
        if (resource === 'cpu') {
          // Extract CPU value
          const cpuMatch = subText.match(/CPU:\s*([^,]+)/)
          cpuMemoryValue = cpuMatch ? cpuMatch[1].trim() : ''
        } else if (resource === 'memory') {
          // Extract Memory value
          const memoryMatch = subText.match(/Memory:\s*(.+)/)
          cpuMemoryValue = memoryMatch ? memoryMatch[1].trim() : ''
        }
      }
    })
    commit('wizard/model$update', {
      path: commitCpuMemory,
      value: cpuMemoryValue,
      force: true,
    })
    return cpuMemoryValue
  }

  function isMachineCustom(path) {
    const fullpath = path ? `/spec/${path}/podResources/machine` : '/spec/podResources/machine'
    const modelPathValue = getValue(model, fullpath)
    // watchDependency(`model#${fullpath}`)
    return modelPathValue === 'custom'
  }

  function isMachineNotCustom(path) {
    return !isMachineCustom(path)
  }

  function setMachineToCustom() {
    const machine = getValue(model, '/spec/admin/machineProfiles/default')
    return machine || 'custom'
  }

  const ifCapiProviderIsNotEmpty = () => {
    // watchDependency('model#/form/capi/provider')
    const val = getValue(model, '/form/capi/provider')
    if (val) return true
  }

  const showMultiselectZone = () => {
    // watchDependency('model#/form/capi/dedicated')
    const val = getValue(model, '/form/capi/provider')

    if (val === 'capz' && ifDedicated()) return true
  }

  const showSelectZone = () => {
    // watchDependency('model#/form/capi/dedicated')
    const val = getValue(model, '/form/capi/provider')
    if (val !== 'capz' && ifDedicated()) return true
  }

  const ifDedicated = () => {
    const val = getValue(model, 'form/capi/dedicated')
    if (val) return true
  }

  const dedicatedOnChange = () => {
    const val = getValue(model, 'form/capi/dedicated')
    if (!val) {
      commit('wizard/model$delete', 'form/capi/zones')
      commit('wizard/model$delete', 'form/capi/sku')
    }
  }

  const ifZones = () => {
    // watchDependency('model#/form/capi/zones')
    // watchDependency('model#/form/capi/dedicated')
    const zones = getValue(model, 'form/capi/zones') || []
    const isDedicated = getValue(model, 'form/capi/dedicated')
    if (zones.length && isDedicated) return true
  }

  const zonesOnChange = () => {
    const zones = getValue(model, 'form/capi/zones') || []
    if (!zones.length) commit('wizard/model$delete', 'form/capi/sku')
  }

  function setStorageClass() {
    const deletionPolicy = getValue(model, '/spec/deletionPolicy') || ''
    let storageClass = getValue(model, '/spec/admin/storageClasses/default') || ''
    const storageClassList = getValue(model, '/spec/admin/storageClasses/available') || []
    const suffix = '-retain'

    const simpleClassList = storageClassList.filter((item) => {
      return !item.endsWith(suffix)
    })
    const retainClassList = storageClassList.filter((item) => {
      return item.endsWith(suffix)
    })
    if (deletionPolicy === 'WipeOut' || deletionPolicy === 'Delete') {
      storageClass = simpleClassList.length ? simpleClassList[0] : retainClassList[0]
    } else {
      storageClass = retainClassList.length ? retainClassList[0] : simpleClassList[0]
    }

    const isChangeable = isToggleOn('storageClasses')
    if (isChangeable && storageClass) {
      commit('wizard/model$update', {
        path: '/spec/admin/storageClasses/default',
        value: storageClass,
        force: true,
      })
    }
  }

  async function getNamespaces() {
    const params = storeGet('/route/params')
    const { user, cluster, group, version, resource } = params
    try {
      const resp = await akp.resources.create({
        owner: user,
        cluster,
        group: 'identity.k8s.appscode.com',
        version: 'v1alpha1',
        resource: 'selfsubjectnamespaceaccessreviews',
        object: {
          apiVersion: 'identity.k8s.appscode.com/v1alpha1',
          kind: 'SelfSubjectNamespaceAccessReview',
          spec: {
            resourceAttributes: [
              {
                verb: 'create',
                group: group,
                version: version,
                resource: resource,
              },
            ],
          },
        },
      })
      const projects = resp?.status?.projects
      if (projects) {
        let projectsNamespace = []
        projectsNamespace = Object.keys(projects).map((project) => ({
          project: project,
          namespaces: projects[project].map((namespace) => ({
            text: namespace,
            value: namespace,
          })),
        }))
        namespaces = projectsNamespace
      } else {
        namespaces = resp?.status?.namespaces || []
      }
      return namespaces
    } catch (e) {
      console.log(e)
      return []
    }
  }

  function showRecovery() {
    // watchDependency('discriminator#/recovery')
    const isRecoveryOn = getValue(discriminator, '/recovery') || ''
    return isRecoveryOn
  }

  function onAuthChange() {
    commit('wizard/model$update', {
      path: '/spec/authSecret/name',
      value: '',
      force: true,
    })
    commit('wizard/model$update', {
      path: '/spec/authSecret/password',
      value: '',
      force: true,
    })
  }

  function clearConfiguration() {
    const configOn = getValue(discriminator, '/configDatabase')

    if (!configOn) {
      commit('wizard/model$delete', '/spec/configuration')
    }
  }

  function isConfigDatabaseOn() {
    // watchDependency('discriminator#/configDatabase')
    return getValue(discriminator, '/configDatabase')
  }

  function showIssuer() {
    // watchDependency('model#/spec/admin/tls/default')
    const isTlsEnabled = getValue(model, '/spec/admin/tls/default')
    const isIssuerToggleEnabled = isToggleOn('clusterIssuers')
    return isTlsEnabled && isIssuerToggleEnabled
  }

  function setMonitoring() {
    const agent = getValue(model, '/spec/admin/monitoring/agent') || ''
    return !!agent
  }

  function updateAlertValue() {
    const isMonitorEnabled = getValue(discriminator, '/monitoring')
    const alert = isMonitorEnabled ? 'warning' : 'none'
    // update alert value depend on monitoring profile
    commit('wizard/model$update', {
      path: '/form/alert/enabled',
      value: alert,
      force: true,
    })
    const agent = isMonitorEnabled ? 'prometheus.io/operator' : ''
    commit('wizard/model$update', {
      path: '/spec/admin/monitoring/agent',
      value: agent,
      force: true,
    })
  }

  function showAlerts() {
    // watchDependency('discriminator#/monitoring')
    const isMonitorEnabled = getValue(discriminator, '/monitoring')
    return isMonitorEnabled && isToggleOn('alert')
  }

  function setBackup() {
    const backup = getValue(model, '/spec/backup/tool')
    const val = getValue(model, '/spec/admin/backup/enable/default')
    return backup === 'KubeStash' && features.includes('backup') && val
  }

  function onBackupSwitch() {
    const isBackupOn = getValue(discriminator, '/backup')
    commit('wizard/model$update', {
      path: '/spec/backup/tool',
      value: isBackupOn ? 'KubeStash' : '',
      force: true,
    })
  }

  let placement = []
  let versions = []
  let storageClass = []
  let clusterIssuers = []
  let nodetopologiesShared = []
  let nodetopologiesDedicated = []
  let features = []
  let namespaces = []

  async function initBundle() {
    const owner = storeGet('/route/params/user')
    const cluster = storeGet('/route/params/cluster')
    const namespace = getValue(model, '/metadata/release/namespace')

    let db = getValue(model, '/metadata/resource/kind')
    db = db.toLowerCase()

    try {
      const clusters = await akp.client('akp.cluster.v2.ClusterService')
      const bundle = await clusters.getDatabaseBundle({
        cluster: { owner, name: cluster },
        parts: ['features', 'common', 'versions'],
        database: db,
      })
      features = bundle.features
      placement = bundle.placementPolicies
      versions = bundle.versions
      storageClass = bundle.storageClasses
      clusterIssuers = bundle.clusterIssuers
      nodetopologiesDedicated = bundle.dedicatedNodeTopologies
      nodetopologiesShared = bundle.sharedNodeTopologies

      const response = await akp.resources.get({
        owner,
        cluster,
        group: 'core',
        version: 'v1',
        resource: 'namespaces',
        name: namespace,
      })
      const annotations = response?.metadata?.annotations || {}
      const uidRange = annotations['openshift.io/sa.scc.uid-range']
      if (uidRange) {
        commit('wizard/model$update', {
          path: '/spec/openshift/securityContext/runAsUser',
          value: 0,
          force: true,
        })
      }
    } catch (e) {
      console.log(e)
    }

    if (!getValue(model, `/spec/admin/databases/MSSQLServer/mode/toggle`)) {
      let defMode = getDefault('databases/MSSQLServer/mode') || ''
      if (defMode === '') {
        const arr = getValue(model, '/spec/databases/MSSQLServer/mode/available') || []
        if (arr.length) defMode = arr[0]
      }
      commit('wizard/model$update', {
        path: '/spec/mode',
        value: defMode,
        force: true,
      })
    }

    if (!features.includes('tls')) {
      commit('wizard/model$update', {
        path: '/spec/admin/tls/default',
        value: false,
        force: true,
      })
    }
    if (!features.includes('binding')) {
      commit('wizard/model$update', {
        path: '/spec/admin/expose/enable/default',
        value: false,
        force: true,
      })
    }
    if (!features.includes('monitoring')) {
      commit('wizard/model$update', {
        path: '/spec/admin/monitoring/agent',
        value: '',
        force: true,
      })
      commit('wizard/model$update', {
        path: '/form/alert/enabled',
        value: 'none',
        force: true,
      })
    }
    if (!features.includes('backup')) {
      commit('wizard/model$update', {
        path: '/spec/admin/archiver/enable/default',
        value: false,
        force: true,
      })
      commit('wizard/model$update', {
        path: '/spec/backup/tool',
        value: '',
        force: true,
      })
    }
    namespaces = getNamespaces()
    setDiscriminatorValue('/bundleApiLoaded', true)
  }

  function fetchOptions(type) {
    let kind = getValue(model, '/metadata/resource/kind')

    let returnArray = []
    if (type === 'clusterTier/placement') {
      returnArray = placement
    } else if (type === `databases/${kind}/versions`) {
      returnArray = versions
    } else if (type === 'storageClasses') {
      returnArray = storageClass
    } else if (type === 'clusterIssuers') {
      returnArray = clusterIssuers
    }

    if (returnArray.length === 1) {
      const path = `/spec/admin/${type}/default`
      commit('wizard/model$update', {
        path: path,
        value: returnArray[0],
        force: true,
      })
    }

    return returnArray
  }

  let archiverMap = []
  let archiverCalled = false

  async function getIssuers() {
    const options = (await getValue(model, '/spec/admin/clusterIssuers/available')) || []
    const bundleData = fetchOptions('clusterIssuers') || []
    const val = bundleData.filter((item) => options.includes(item))
    return val
  }

  async function getAdminOptions(type) {
    // watchDependency('discriminator#/bundleApiLoaded')

    if (type === 'storageClasses' && !archiverCalled) {
      getArchiverName()
    }

    const options = (await getValue(model, `/spec/admin/${type}/available`)) || []

    if (type.endsWith('/mode')) {
      const modes = options.length ? options : Object.keys(modeDetails)
      return modes.map((item) => ({
        description: modeDetails[item]?.description || '',
        text: modeDetails[item]?.text || '',
        value: item,
      }))
    }
    if (options.length === 0) {
      return fetchOptions(type)
    }
    return options
  }

  function showArchiver() {
    return checkIfFeatureOn('archiver')
  }

  async function getArchiverName() {
    try {
      archiverCalled = true
      const params = storeGet('/route/params')
      const { user, cluster, group, resource } = params
      const resp = await akp.resources.list({
        owner: user,
        cluster,
        group: 'storage.k8s.io',
        version: 'v1',
        resource: 'storageclasses',
      })

      resp?.items?.forEach((item) => {
        const annotations = item.metadata?.annotations
        const classname = item.metadata?.name
        const annotationKeyToFind = `${resource}.${group}/archiver`
        archiverMap.push({ storageClass: classname, annotation: annotations[annotationKeyToFind] })
        return resp
      })
    } catch (e) {
      console.log(e)
    }
  }

  function onArchiverChange() {
    const isArchiverOn = getValue(model, '/spec/admin/archiver/enable/default')

    const stClass = getValue(model, '/spec/admin/storageClasses/default')
    const found = archiverMap.find((item) => item.storageClass === stClass)
    const via = getValue(model, '/spec/admin/archiver/via')

    if (!isArchiverOn) {
      commit('wizard/model$update', {
        path: '/spec/archiverName',
        value: '',
        force: true,
      })
    } else {
      if (via === 'VolumeSnapshotter') {
        commit('wizard/model$update', {
          path: '/spec/archiverName',
          value: found.annotation,
          force: true,
        })
      } else {
        const kind = getValue(model, '/metadata/resource/kind')
        commit('wizard/model$update', {
          path: '/spec/archiverName',
          value: kind.toLowerCase(),
          force: true,
        })
      }
    }
  }

  function showArchiverAlert() {
    // watchDependency('model#/spec/admin/storageClasses/default')

    const mode = getValue(model, '/spec/mode')
    if (mode === 'Standalone') return false

    const via = getValue(model, '/spec/admin/archiver/via')

    if (via === 'VolumeSnapshotter') {
      // toggle archiver to false when storageClass annotation not found
      const stClass = getValue(model, '/spec/admin/storageClasses/default')
      const found = archiverMap.find((item) => item.storageClass === stClass)
      const show = !found?.annotation
      if (show) {
        commit('wizard/model$update', {
          path: '/spec/admin/archiver/enable/default',
          value: false,
          force: true,
        })
        return true
      } else onArchiverChange()
    } else onArchiverChange()
    return false
  }

  let backupToolInitialValue = ''
  function checkIfFeatureOn(type) {
    let val = getValue(model, `/spec/admin/${type}/toggle`)
    if (type === 'backup' || type === 'archiver' || type === 'expose') {
      val = getValue(model, `/spec/admin/${type}/enable/toggle`)
    }
    const backupVal = getValue(model, '/spec/backup/tool')
    if (type === 'backup') {
      if (backupToolInitialValue === '') {
        backupToolInitialValue =
          features.includes('backup') && backupVal === 'KubeStash' && val ? 'on' : 'off'
        return features.includes('backup') && backupVal === 'KubeStash' && val
      } else {
        if (backupToolInitialValue === 'on') {
          return true
        } else {
          return false
        }
      }
    } else if (type === 'tls') {
      return features.includes('tls') && val
    } else if (type === 'expose') {
      return features.includes('binding') && val
    } else if (type === 'monitoring') {
      return features.includes('monitoring') && val
    } else if (type === 'archiver') {
      return features.includes('backup') && val
    }
  }

  function isToggleOn(type) {
    // watchDependency('discriminator#/bundleApiLoaded')
    // watchDependency('model#/spec/admin/deployment/default')
    const bundleApiLoaded = getValue(discriminator, '/bundleApiLoaded')
    let deploymentType = getValue(model, `/spec/admin/deployment/default`)
    if (type === 'tls' || type === 'backup' || type === 'expose' || type === 'monitoring') {
      return checkIfFeatureOn(type)
    } else if (
      type === 'clusterTier' ||
      type === 'clusterTier/placement' ||
      type === 'clusterTier/nodeTopology'
    ) {
      if (deploymentType === 'Dedicated' && bundleApiLoaded) return true
      else return false
    } else if (type === 'deployment') {
      const deploymentType = getValue(model, '/spec/admin/deployment/default')
      if (!nodetopologiesDedicated.length && deploymentType === 'Dedicated') {
        commit('wizard/model$update', {
          path: '/spec/admin/deployment/default',
          value: 'Shared',
          force: true,
        })
      }
      return (
        getValue(model, `/spec/admin/${type}/toggle`) &&
        nodetopologiesDedicated.length &&
        bundleApiLoaded
      )
    } else return getValue(model, `/spec/admin/${type}/toggle`) && bundleApiLoaded
  }

  async function getNodeTopology() {
    // watchDependency('model#/spec/admin/deployment/default')
    // watchDependency('model#/spec/admin/clusterTier/default')
    const deploymentType = getValue(model, '/spec/admin/deployment/default') || ''
    const clusterTier = getValue(model, '/spec/admin/clusterTier/default') || ''
    let nodeTopologyList = getValue(model, `/spec/admin/clusterTier/nodeTopology/available`) || []

    const provider = storeGet('/cluster/clusterDefinition/result/provider') || ''

    if (deploymentType === 'Shared') nodeTopologyList = nodetopologiesShared
    else if (deploymentType === 'Dedicated') nodeTopologyList = nodetopologiesDedicated

    const filteredList = filterNodeTopology(nodeTopologyList, clusterTier, provider)
    return filteredList
  }

  function filterNodeTopology(list, tier, provider) {
    // first filter the list from value that exists from the filtered list got from API
    const filteredlist = list

    // filter the list based on clusterTier
    if (provider === 'EKS') {
      return filteredlist.filter((item) => {
        if (tier === 'CPUOptimized') return item.startsWith('c')
        else if (tier === 'MemoryOptimized') return item.startsWith('r')
        else return !item.startsWith('c') && !item.startsWith('r')
      })
    } else if (provider === 'AKS') {
      return filteredlist.filter((item) => {
        if (tier === 'CPUOptimized') return item.startsWith('f') || item.startsWith('fx')
        else if (tier === 'MemoryOptimized')
          return (
            item.startsWith('e') ||
            item.startsWith('eb') ||
            item.startsWith('ec') ||
            item.startsWith('m') ||
            item.startsWith('d')
          )
        else
          return (
            !(item.startsWith('f') || item.startsWith('fx')) &&
            !(
              item.startsWith('e') ||
              item.startsWith('eb') ||
              item.startsWith('ec') ||
              item.startsWith('m') ||
              item.startsWith('d')
            )
          )
      })
    } else if (provider === 'GKE') {
      return filteredlist.filter((item) => {
        if (tier === 'CPUOptimized')
          return item.startsWith('h3') || item.startsWith('c2') || item.startsWith('c2d')
        else if (tier === 'MemoryOptimized')
          return (
            item.startsWith('x4') ||
            item.startsWith('m1') ||
            item.startsWith('m2') ||
            item.startsWith('m3')
          )
        else
          return (
            !(item.startsWith('h3') || item.startsWith('c2') || item.startsWith('c2d')) &&
            !(
              item.startsWith('x4') ||
              item.startsWith('m1') ||
              item.startsWith('m2') ||
              item.startsWith('m3')
            )
          )
      })
    } else return filteredlist
  }

  function showAdditionalSettings() {
    // watchDependency('discriminator#/bundleApiLoaded')
    return features.length
  }

  function getDefault(type) {
    const val = getValue(model, `/spec/admin/${type}/default`) || ''
    return val
  }

  function initDeletionPolicy() {
    const deletionPolicy = getDefault('deletionPolicy')
    const options = {
      DoNotTerminate: {
        text: 'DoNotTerminate — Blocks deletion; protects against accidental removal',
        value: 'DoNotTerminate',
      },
      Halt: {
        text: 'Halt — Deletes pods & services; retains data, secrets & backups',
        value: 'Halt',
      },
      Delete: {
        text: 'Delete — Deletes pods, services & data; retains secrets & backups',
        value: 'Delete',
      },
      WipeOut: {
        text: 'WipeOut — Deletes everything, including data, secrets & backups',
        value: 'WipeOut',
      },
    }
    return options[deletionPolicy] || options.WipeOut
  }

  function getDefaulPid() {
    return (pid = getValue(model, '/spec/pid') || '')
  }

  function onPidChange() {
    const pid = getValue(discriminator, '/pid')
    if (pid !== 'Custom') commit('wizard/model$delete', '/spec/pidSecretRef')
    commit('wizard/model$update', {
      path: '/spec/pid',
      value: pid !== 'Custom' ? pid : '',
      force: true,
    })
  }

  function isPidCustom() {
    // watchDependency('discriminator#/pid')
    const pid = getValue(discriminator, '/pid')
    return pid === 'Custom'
  }

  function onCustomPidChange() {
    const customPid = getValue(discriminator, '/customPid')
    commit('wizard/model$update', {
      path: '/spec/pid',
      value: customPid,
      force: true,
    })
  }

  function isPidFromSecret() {
    return !!getValue(model, '/spec/pidSecretRef/name')
  }

  function showCustomPidInput() {
    return isPidCustom() && !getValue(discriminator, '/pidFromSecret')
  }

  function showPidSecretFields() {
    return isPidCustom() && !!getValue(discriminator, '/pidFromSecret')
  }

  function onPidFromSecretChange() {
    if (getValue(discriminator, '/pidFromSecret')) {
      commit('wizard/model$update', { path: '/spec/pid', value: 'Custom', force: true })
      return
    }
    commit('wizard/model$delete', '/spec/pidSecretRef')
    commit('wizard/model$update', {
      path: '/spec/pid',
      value: getValue(discriminator, '/customPid') || '',
      force: true,
    })
  }

  async function getPidSecrets() {
    const { user, cluster } = storeGet('/route/params')
    const namespace = getValue(model, '/metadata/release/namespace')
    try {
      const resp = await akp.resources.list({
        owner: user,
        cluster,
        group: 'core',
        version: 'v1',
        resource: 'secrets',
        namespace,
        filter: { items: { metadata: { name: null } } },
      })
      return (resp?.items || []).map((item) => item.metadata?.name)
    } catch (e) {
      console.log(e)
      return []
    }
  }

  async function getPidSecretKeys() {
    const name = getValue(model, '/spec/pidSecretRef/name')
    if (!name) return []
    const { user, cluster } = storeGet('/route/params')
    const namespace = getValue(model, '/metadata/release/namespace')
    try {
      const resp = await akp.resources.get({
        owner: user,
        cluster,
        group: 'core',
        version: 'v1',
        resource: 'secrets',
        namespace,
        name,
      })
      return Object.keys(resp?.data || {})
    } catch (e) {
      console.log(e)
      return []
    }
  }

  function showEULAWarning() {
    return !getValue(model, '/spec/acceptEULA')
  }

  function convertToUTC(localTime) {
    const date = new Date(localTime)
    if (isNaN(date.getTime())) return

    const utcString = date.toISOString()
    return utcString
  }

  function onTimestampChange() {
    const localTime = getValue(model, '/spec/init/archiver/recoveryTimestamp')
    if (!localTime) return ''

    const utcString = convertToUTC(localTime)
    if (!utcString) return

    // Only update if the value is not already in UTC format
    if (localTime !== utcString) {
      commit('wizard/model$update', {
        path: '/spec/init/archiver/recoveryTimestamp',
        value: utcString,
        force: true,
      })
    }
    return utcString
  }

  function getComponentLogStats(snapshot) {
    if (!snapshot || !snapshot.status || !snapshot.status.components) {
      return null
    }

    const components = snapshot.status.components
    const appKind = snapshot.spec?.appRef?.kind

    if (appKind === 'MongoDB') {
      for (const [key, value] of Object.entries(components)) {
        if (key.endsWith('0') && value.logStats) {
          return value.logStats
        }
      }
    }

    if (components['log'] && components['log'].logStats) {
      return components['log'].logStats
    }

    return null
  }

  async function getRefDbNames() {
    const namespace = getValue(discriminator, '/refNamespace')
    if (!namespace) return []

    const params = storeGet('/route/params')
    const { user, cluster } = params
    try {
      const resp = await akp.resources.list({
        owner: user,
        cluster,
        group: 'storage.kubestash.com',
        version: 'v1alpha1',
        resource: 'repositories',
        namespace,
      })
      const items = resp?.items || []
      const names = items
        .filter((item) => {
          const kind = item.spec?.appRef?.kind
          return !kind || kind === 'MSSQLServer'
        })
        .map((item) => item.spec?.appRef?.name || item.metadata?.name)
        .filter(Boolean)
      return [...new Set(names)].map((name) => ({ text: name, value: name }))
    } catch (e) {
      console.log(e)
      return []
    }
  }

  function onRefNamespaceChange() {
    setDiscriminatorValue('refDBName', '')
    setDiscriminatorValue('refDBNameError', '')
  }

  async function onRefDBNameChange() {
    setDiscriminatorValue('refDBNameError', '')
    await setPointInTimeRecovery()
  }

  function validateRefDBName() {
    const refDBName = getValue(discriminator, '/refDBName')
    if (!refDBName) return 'This field is required'
    return getValue(discriminator, '/refDBNameError') || ''
  }

  async function setPointInTimeRecovery() {
    const owner = storeGet('/route/params/user')
    const cluster = storeGet('/route/params/cluster')
    const refNamespace = getValue(discriminator, '/refNamespace')
    const refDBName = getValue(discriminator, '/refDBName')
    if (!refNamespace || !refDBName) return

    try {
      const repositoriesResp = await akp.resources.get({
        owner,
        cluster,
        group: 'storage.kubestash.com',
        version: 'v1alpha1',
        resource: 'repositories',
        namespace: refNamespace,
        name: `${refDBName}-full`,
      })
      const snapshotsResp = await akp.resources.get({
        owner,
        cluster,
        group: 'storage.kubestash.com',
        version: 'v1alpha1',
        resource: 'snapshots',
        namespace: refNamespace,
        name: `${refDBName}-incremental-snapshot`,
      })

      const logStats = getComponentLogStats(snapshotsResp)
      if (!logStats) {
        throw new Error(`No recovery window found in snapshot ${refDBName}-incremental-snapshot`)
      }

      commit('wizard/model$update', {
        path: `/spec/init/archiver/encryptionSecret/name`,
        value: repositoriesResp?.spec.encryptionSecret.name,
        force: true,
      })
      commit('wizard/model$update', {
        path: `/spec/init/archiver/encryptionSecret/namespace`,
        value: repositoriesResp?.spec.encryptionSecret.namespace,
        force: true,
      })
      commit('wizard/model$update', {
        path: `/spec/init/archiver/fullDBRepository/name`,
        value: `${refDBName}-full`,
        force: true,
      })
      commit('wizard/model$update', {
        path: `/spec/init/archiver/fullDBRepository/namespace`,
        value: `${refNamespace}`,
        force: true,
      })
      commit('wizard/model$update', {
        path: `/spec/init/archiver/manifestRepository/name`,
        value: `${refDBName}-manifest`,
        force: true,
      })
      commit('wizard/model$update', {
        path: `/spec/init/archiver/manifestRepository/namespace`,
        value: `${refNamespace}`,
        force: true,
      })

      commit('wizard/model$update', {
        path: `/spec/init/archiver/recoveryTimestamp`,
        value: convertToUTC(logStats.end),
        force: true,
      })
      commit('wizard/model$update', {
        path: `/minDate`,
        value: convertToUTC(logStats.start),
        force: true,
      })
      commit('wizard/model$update', {
        path: `/maxDate`,
        value: convertToUTC(logStats.end),
        force: true,
      })
      setDiscriminatorValue('refDBNameError', '')
    } catch (e) {
      setDiscriminatorValue(
        'refDBNameError',
        e.rawMessage ||
          e.message ||
          'Invalid name / namespace for recovery timestamp',
      )
      commit('wizard/model$update', {
        path: `/spec/init/archiver/recoveryTimestamp`,
        value: '',
        force: true,
      })
      commit('wizard/model$update', {
        path: `/minDate`,
        value: '',
        force: true,
      })
      commit('wizard/model$update', {
        path: `/maxDate`,
        value: '',
        force: true,
      })
      commit('wizard/model$delete', '/spec/init/archiver/encryptionSecret')
      commit('wizard/model$delete', '/spec/init/archiver/fullDBRepository')
      commit('wizard/model$delete', '/spec/init/archiver/manifestRepository')
      console.log(e)
    }
  }

  async function getReferSecrets() {
    const referSecret = getValue(discriminator, '/referSecret')
    if (!referSecret) {
      return []
    }

    const params = storeGet('/route/params')
    const { user, cluster } = params
    const namespace = getValue(model, `/metadata/release/namespace`)

    const options = []
    try {
      const resp = await akp.resources.list({
        owner: user,
        cluster,
        group: 'core',
        version: 'v1',
        resource: 'secrets',
        namespace,
        filter: { items: { metadata: { name: null }, data: null } },
      })
      const items = resp?.items || []
      items.forEach((ele) => {
        const keys = Object.keys(ele.data || {})
        if (keys.length === 2 && keys.includes('username') && keys.includes('password'))
          options.push(ele.metadata?.name)
      })
    } catch (e) {
      console.log(e)
    }
    return options
  }

  function showSecretDropdown() {
    const modelPathValue = getValue(discriminator, '/referSecret')
    // watchDependency('discriminator#/referSecret')
    return !!modelPathValue && showReferSecret()
  }

  function showReferSecret() {
    const modelPathValue = getValue(discriminator, '/createAuthSecret')
    // watchDependency('discriminator#/createAuthSecret')
    return !!modelPathValue
  }

  function getDefaultValue(path) {
    const val = getValue(model, `/${path}`) || ''
    return val
  }

  function showReferSecretSwitch() {
    const modelPathValue = getValue(model, '/spec/admin/authCredential/referExisting')
    // watchDependency('discriminator#/createAuthSecret')
    return !!modelPathValue && showReferSecret()
  }

  function onReferSecretChange() {
    commit('wizard/model$update', {
      path: '/spec/authSecret/name',
      value: '',
      force: true,
    })
  }

  function setServiceTemplate() {
    const serviceTemplates = getValue(model, '/spec/admin/serviceTemplates') || []
    if (serviceTemplates.length) return serviceTemplates
  }
  setDiscriminatorValue('initScript', false)
  setDiscriminatorValue('initScriptSource', 'configMap')

  function isInitScriptOn() {
    return !!getValue(discriminator, '/initScript')
  }

  function isInitScriptSource(source) {
    return getValue(discriminator, '/initScriptSource') === source
  }

  function onInitScriptChange() {
    if (!getValue(discriminator, '/initScript')) commit('wizard/model$delete', '/spec/init/script')
  }

  function onInitScriptSourceChange() {
    const source = getValue(discriminator, '/initScriptSource')
    const other = source === 'secret' ? 'configMap' : 'secret'
    commit('wizard/model$delete', `/spec/init/script/${other}`)
  }

  async function getInitScriptSources(resource) {
    const { user, cluster } = storeGet('/route/params')
    const namespace = getValue(model, '/metadata/release/namespace')
    try {
      const resp = await akp.resources.list({
        owner: user,
        cluster,
        group: 'core',
        version: 'v1',
        resource,
        namespace,
        filter: { items: { metadata: { name: null } } },
      })
      return (resp?.items || []).map((item) => item.metadata?.name)
    } catch (e) {
      console.log(e)
      return []
    }
  }


  function showBackupStorage(type) {
    if (!getValue(model, `/spec/admin/${type}/backupStorage/toggle`)) return false
    if (type === 'archiver') return !!getValue(model, '/spec/admin/archiver/enable/default')
    return (
      !!getValue(discriminator, '/backup') &&
      getValue(model, '/spec/admin/backup/by') !== 'BackupBlueprint'
    )
  }

  // Mirrors KubeStash BackupStorage.UsageAllowed; the webhook rejects storages the DB namespace can't use.
  function isBackupStorageUsable(storage, namespace, namespaceLabels) {
    const allowed = storage.spec?.usagePolicy?.allowedNamespaces || {}
    if (allowed.from === 'All') return true
    if (allowed.from === 'Same') return storage.metadata?.namespace === namespace
    if (allowed.from !== 'Selector' || !allowed.selector) return false

    const { matchLabels = {}, matchExpressions = [] } = allowed.selector
    const labelsMatch = Object.entries(matchLabels).every(
      ([key, value]) => namespaceLabels[key] === value,
    )
    const expressionsMatch = matchExpressions.every(({ key, operator, values = [] }) => {
      const hasKey = Object.prototype.hasOwnProperty.call(namespaceLabels, key)
      if (operator === 'In') return hasKey && values.includes(namespaceLabels[key])
      if (operator === 'NotIn') return !hasKey || !values.includes(namespaceLabels[key])
      if (operator === 'Exists') return hasKey
      if (operator === 'DoesNotExist') return !hasKey
      return false
    })
    return labelsMatch && expressionsMatch
  }

  async function getBackupStorages() {
    const owner = storeGet('/route/params/user')
    const cluster = storeGet('/route/params/cluster')
    const namespace = getValue(model, '/metadata/release/namespace')
    try {
      const [storageResp, namespaceResp] = await Promise.all([
        akp.resources.list({
          owner,
          cluster,
          group: 'storage.kubestash.com',
          version: 'v1alpha1',
          resource: 'backupstorages',
        }),
        akp.resources.get({
          owner,
          cluster,
          group: 'core',
          version: 'v1',
          resource: 'namespaces',
          name: namespace,
        }),
      ])
      const namespaceLabels = namespaceResp?.metadata?.labels || {}
      return (storageResp?.items || [])
        .filter((item) => isBackupStorageUsable(item, namespace, namespaceLabels))
        .map((item) => {
          const { name, namespace: storageNamespace } = item.metadata
          return {
            text: `${storageNamespace}/${name}`,
            value: { name, namespace: storageNamespace },
          }
        })
    } catch (e) {
      console.log(e)
      return []
    }
  }

  // The chart clones this default Archiver with the selected BackupStorage; the template skips
  // the clone when the selection equals the default's storage.
  async function onArchiverBackupStorageChange() {
    const selected = getValue(model, '/spec/archiver/backupStorage')
    if (!selected?.name) return

    const owner = storeGet('/route/params/user')
    const cluster = storeGet('/route/params/cluster')
    const kind = getValue(model, '/metadata/resource/kind').toLowerCase()
    const archiverName = getValue(model, '/spec/archiverName') || kind
    try {
      const archiver = await akp.resources.get({
        owner,
        cluster,
        group: 'archiver.kubedb.com',
        version: 'v1alpha1',
        namespace: 'kubedb',
        resource: `${kind}archivers`,
        name: archiverName,
      })
      commit('wizard/model$update', {
        path: '/spec/archiver/spec',
        value: archiver?.spec || {},
        force: true,
      })
    } catch (e) {
      console.log(e)
    }
  }

  // Replica count must be an integer in [min, max]; max may be Infinity. Form rules
  // always pass max, as the form appends the field value after the pipe args.
  // Mirrors the KubeDB validating webhook so invalid values are caught in the form.
  function validateReplicas(path, min, max) {
    const value = getValue(model, path)
    const replicas = Number(value)
    const lo = Number(min)
    const hi = max === undefined || max === '' ? Infinity : Number(max)
    if (
      value === '' ||
      value == null ||
      !Number.isInteger(replicas) ||
      replicas < lo ||
      replicas > hi
    ) {
      return hi === Infinity
        ? `Replicas must be at least ${lo}`
        : `Replicas must be between ${lo} and ${hi}`
    }
    return ''
  }

  return {
    validateReplicas,
    showBackupStorage,
    getBackupStorages,
    onArchiverBackupStorageChange,
    isInitScriptOn,
    isInitScriptSource,
    onInitScriptChange,
    onInitScriptSourceChange,
    getInitScriptSources,
    showReferSecretSwitch,
    onReferSecretChange,
    getDefaultValue,
    showSecretDropdown,
    showReferSecret,
    getReferSecrets,
    setPointInTimeRecovery,
    getRefDbNames,
    onRefNamespaceChange,
    onRefDBNameChange,
    validateRefDBName,
    showRecovery,
    showAdditionalSettings,
    initBundle,
    isEqualToModelPathValue,
    showStorageSizeField,
    onModeChange,
    getMachineListForOptions,
    setLimits,
    setRequests,
    setMachineToCustom,
    ifCapiProviderIsNotEmpty,
    ifDedicated,
    dedicatedOnChange,
    ifZones,
    zonesOnChange,
    showMultiselectZone,
    showSelectZone,
    setStorageClass,
    getNamespaces,
    isToggleOn,
    getIssuers,
    getAdminOptions,
    getNodeTopology,
    isMachineNotCustom,
    isMachineCustom,
    onAuthChange,
    clearConfiguration,
    isConfigDatabaseOn,
    showIssuer,
    setMonitoring,
    showAlerts,
    onBackupSwitch,
    updateAlertValue,
    setBackup,
    getDefault,
    initDeletionPolicy,
    getDefaulPid,
    onPidChange,
    isPidCustom,
    isPidFromSecret,
    showCustomPidInput,
    showPidSecretFields,
    onPidFromSecretChange,
    getPidSecrets,
    getPidSecretKeys,
    onCustomPidChange,
    showEULAWarning,
    onArchiverChange,
    showArchiverAlert,
    showArchiver,
    filterNodeTopology,
    onTimestampChange,
    setServiceTemplate,
  }
}
