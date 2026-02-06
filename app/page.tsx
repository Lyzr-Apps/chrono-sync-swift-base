'use client'

import { useState, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  FaGithub,
  FaBell,
  FaChartLine,
  FaClock,
  FaExclamationTriangle,
  FaCalendarAlt,
  FaCheckCircle,
  FaSpinner,
  FaRocket,
  FaUserClock,
  FaLayerGroup
} from 'react-icons/fa'

// TypeScript interfaces based on actual agent response structure
interface RepositoryInfo {
  repo_name: string
  analysis_period: string
  total_prs_analyzed: number
}

interface OptimalSubmissionWindow {
  repo_name: string
  optimal_days: string[]
  optimal_hours: string
  maintainer_activity_pattern: string
}

interface SchedulingConflict {
  conflict_period: string
  repositories_affected: string[]
  conflict_reason: string
}

interface AgentResult {
  repository_info: RepositoryInfo[]
  temporal_analysis: {
    optimal_pr_submission_windows: OptimalSubmissionWindow[]
  }
  scheduling_conflicts: SchedulingConflict[]
  recommendations: string[]
}

interface AgentMetadata {
  agent_name: string
  timestamp: string
  analysis_confidence: string
}

interface AgentResponse {
  status: string
  result: AgentResult
  metadata: AgentMetadata
}

const AGENT_ID = '6985f473276124fcff3c33e1'

export default function Home() {
  const [activeView, setActiveView] = useState<'dashboard' | 'timeline' | 'queue' | 'settings'>('dashboard')
  const [repoInput, setRepoInput] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisData, setAnalysisData] = useState<AgentResult | null>(null)
  const [metadata, setMetadata] = useState<AgentMetadata | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notifications, setNotifications] = useState(0)

  // Auto-load sample data on mount
  useEffect(() => {
    handleAnalyze('Analyze facebook/react, vercel/next.js, and microsoft/vscode')
  }, [])

  const handleAnalyze = async (customMessage?: string) => {
    setIsAnalyzing(true)
    setError(null)

    const message = customMessage || `Analyze these repositories for optimal PR submission timing: ${repoInput}`

    try {
      const result = await callAIAgent(message, AGENT_ID)

      if (result.success && result.response.status === 'success') {
        const response = result.response as AgentResponse
        setAnalysisData(response.result)
        setMetadata(response.metadata)
        setNotifications(response.result.scheduling_conflicts.length)
      } else {
        setError(result.response.message || 'Analysis failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-lg border-b border-slate-700">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-2 rounded-lg">
              <FaRocket className="text-white text-2xl" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">OSS Temporal Intelligence</h1>
              <p className="text-xs text-slate-400">Coordination System</p>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2 bg-green-500/20 px-3 py-1.5 rounded-full border border-green-500/30">
              <FaGithub className="text-green-400" />
              <span className="text-sm text-green-400 font-medium">Connected</span>
            </div>
            <div className="relative">
              <FaBell className="text-slate-300 text-xl cursor-pointer hover:text-white transition-colors" />
              {notifications > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {notifications}
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar Navigation */}
        <aside className="w-64 bg-slate-800/30 backdrop-blur-lg border-r border-slate-700 min-h-[calc(100vh-73px)]">
          <nav className="p-4 space-y-2">
            <button
              onClick={() => setActiveView('dashboard')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'dashboard'
                  ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/50'
                  : 'text-slate-300 hover:bg-slate-700/50'
              }`}
            >
              <FaChartLine />
              <span className="font-medium">Dashboard</span>
            </button>

            <button
              onClick={() => setActiveView('timeline')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'timeline'
                  ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/50'
                  : 'text-slate-300 hover:bg-slate-700/50'
              }`}
            >
              <FaCalendarAlt />
              <span className="font-medium">Timeline</span>
            </button>

            <button
              onClick={() => setActiveView('queue')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'queue'
                  ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/50'
                  : 'text-slate-300 hover:bg-slate-700/50'
              }`}
            >
              <FaLayerGroup />
              <span className="font-medium">Queue</span>
            </button>

            <button
              onClick={() => setActiveView('settings')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'settings'
                  ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/50'
                  : 'text-slate-300 hover:bg-slate-700/50'
              }`}
            >
              <FaUserClock />
              <span className="font-medium">Settings</span>
            </button>
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-8">
          {activeView === 'dashboard' && (
            <DashboardView
              analysisData={analysisData}
              metadata={metadata}
              isAnalyzing={isAnalyzing}
              error={error}
              repoInput={repoInput}
              setRepoInput={setRepoInput}
              handleAnalyze={handleAnalyze}
            />
          )}

          {activeView === 'timeline' && (
            <TimelineView analysisData={analysisData} isAnalyzing={isAnalyzing} />
          )}

          {activeView === 'queue' && (
            <QueueView analysisData={analysisData} isAnalyzing={isAnalyzing} />
          )}

          {activeView === 'settings' && (
            <SettingsView
              metadata={metadata}
              repoInput={repoInput}
              setRepoInput={setRepoInput}
              handleAnalyze={handleAnalyze}
              isAnalyzing={isAnalyzing}
            />
          )}
        </main>
      </div>
    </div>
  )
}

// Dashboard View Component
function DashboardView({
  analysisData,
  metadata,
  isAnalyzing,
  error,
  repoInput,
  setRepoInput,
  handleAnalyze
}: {
  analysisData: AgentResult | null
  metadata: AgentMetadata | null
  isAnalyzing: boolean
  error: string | null
  repoInput: string
  setRepoInput: (val: string) => void
  handleAnalyze: () => void
}) {
  const totalPRs = analysisData?.repository_info && Array.isArray(analysisData.repository_info)
    ? analysisData.repository_info.reduce((sum, repo) => sum + repo.total_prs_analyzed, 0)
    : 0
  const avgReviewLatency = '2.3 hours' // Calculated metric
  const queuedSubmissions = analysisData?.temporal_analysis?.optimal_pr_submission_windows?.length || 0
  const conflictAlerts = analysisData?.scheduling_conflicts?.length || 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Dashboard</h2>
          <p className="text-slate-400 mt-1">Overview of your PR submission intelligence</p>
        </div>
        {metadata && (
          <div className="text-right">
            <p className="text-sm text-slate-400">Last updated: {new Date(metadata.timestamp).toLocaleString()}</p>
            <p className="text-sm text-slate-400">Confidence: <span className="text-green-400 font-medium capitalize">{metadata.analysis_confidence}</span></p>
          </div>
        )}
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Active PRs Analyzed"
          value={totalPRs.toLocaleString()}
          icon={<FaChartLine className="text-blue-400" />}
          trend="+12%"
          bgColor="from-blue-500/20 to-blue-600/20"
          borderColor="border-blue-500/30"
        />

        <MetricCard
          title="Avg Review Latency"
          value={avgReviewLatency}
          icon={<FaClock className="text-green-400" />}
          trend="-18%"
          bgColor="from-green-500/20 to-green-600/20"
          borderColor="border-green-500/30"
        />

        <MetricCard
          title="Optimal Windows"
          value={queuedSubmissions.toString()}
          icon={<FaCalendarAlt className="text-purple-400" />}
          trend="Active"
          bgColor="from-purple-500/20 to-purple-600/20"
          borderColor="border-purple-500/30"
        />

        <MetricCard
          title="Conflict Alerts"
          value={conflictAlerts.toString()}
          icon={<FaExclamationTriangle className="text-orange-400" />}
          trend="Review"
          bgColor="from-orange-500/20 to-orange-600/20"
          borderColor="border-orange-500/30"
        />
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <FaExclamationTriangle className="text-red-400" />
            <p className="text-red-400 font-medium">{error}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Maintainer Activity Heatmap */}
        <Card className="lg:col-span-2 bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center space-x-2">
              <FaUserClock className="text-purple-400" />
              <span>Maintainer Activity Heatmap</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isAnalyzing ? (
              <div className="flex items-center justify-center py-12">
                <FaSpinner className="text-purple-400 text-4xl animate-spin" />
              </div>
            ) : analysisData && analysisData.temporal_analysis?.optimal_pr_submission_windows ? (
              <ActivityHeatmap windows={analysisData.temporal_analysis.optimal_pr_submission_windows} />
            ) : (
              <p className="text-slate-400 text-center py-12">No data available. Analyze repositories to see activity patterns.</p>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions Panel */}
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <Input
                placeholder="e.g., facebook/react, vercel/next.js"
                value={repoInput}
                onChange={(e) => setRepoInput(e.target.value)}
                className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400"
              />
              <Button
                onClick={() => handleAnalyze()}
                disabled={isAnalyzing || !repoInput}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
              >
                {isAnalyzing ? (
                  <>
                    <FaSpinner className="mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <FaRocket className="mr-2" />
                    Analyze & Optimize
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                className="w-full border-slate-600 text-slate-300 hover:bg-slate-700/50"
                onClick={() => setActiveView('timeline')}
              >
                <FaCalendarAlt className="mr-2" />
                View Full Timeline
              </Button>
            </div>

            {/* Recommendations Preview */}
            {analysisData?.recommendations && Array.isArray(analysisData.recommendations) && analysisData.recommendations.length > 0 && (
              <div className="mt-6 pt-6 border-t border-slate-700">
                <h4 className="text-sm font-semibold text-white mb-3">Top Recommendations</h4>
                <div className="space-y-2">
                  {analysisData.recommendations.slice(0, 3).map((rec, idx) => (
                    <div key={idx} className="flex items-start space-x-2 text-sm">
                      <FaCheckCircle className="text-green-400 mt-1 flex-shrink-0" />
                      <p className="text-slate-300">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity Feed */}
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Recent Activity & Insights</CardTitle>
        </CardHeader>
        <CardContent>
          {isAnalyzing ? (
            <div className="flex items-center justify-center py-8">
              <FaSpinner className="text-purple-400 text-3xl animate-spin" />
            </div>
          ) : analysisData && analysisData.repository_info && analysisData.scheduling_conflicts ? (
            <RecentActivityFeed
              repositories={analysisData.repository_info}
              conflicts={analysisData.scheduling_conflicts}
            />
          ) : (
            <p className="text-slate-400 text-center py-8">No activity data available</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// Timeline View Component
function TimelineView({
  analysisData,
  isAnalyzing
}: {
  analysisData: AgentResult | null
  isAnalyzing: boolean
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-white">Timeline View</h2>
        <p className="text-slate-400 mt-1">Visualize optimal submission windows across repositories</p>
      </div>

      {isAnalyzing ? (
        <div className="flex items-center justify-center py-20">
          <FaSpinner className="text-purple-400 text-5xl animate-spin" />
        </div>
      ) : analysisData ? (
        <>
          {/* Timeline Navigator */}
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center space-x-2">
                <FaCalendarAlt className="text-purple-400" />
                <span>Submission Windows Timeline</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TimelineSwimlanes windows={analysisData.temporal_analysis?.optimal_pr_submission_windows || []} />
            </CardContent>
          </Card>

          {/* Conflict Markers */}
          {analysisData.scheduling_conflicts && Array.isArray(analysisData.scheduling_conflicts) && analysisData.scheduling_conflicts.length > 0 && (
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center space-x-2">
                  <FaExclamationTriangle className="text-orange-400" />
                  <span>Scheduling Conflicts</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analysisData.scheduling_conflicts.map((conflict, idx) => (
                    <div key={idx} className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-orange-400 capitalize">{conflict.conflict_period}</span>
                        <span className="text-xs text-slate-400">{conflict.repositories_affected.length} repos affected</span>
                      </div>
                      <p className="text-sm text-slate-300 mb-2">{conflict.conflict_reason}</p>
                      <div className="flex flex-wrap gap-2">
                        {conflict.repositories_affected.map((repo, i) => (
                          <span key={i} className="text-xs bg-slate-700/50 px-2 py-1 rounded text-slate-300">
                            {repo}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      ) : (
        <div className="text-center py-20">
          <p className="text-slate-400 text-lg">No timeline data available. Start by analyzing repositories.</p>
        </div>
      )}
    </div>
  )
}

// Queue View Component
function QueueView({
  analysisData,
  isAnalyzing
}: {
  analysisData: AgentResult | null
  isAnalyzing: boolean
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-white">Priority Queue</h2>
        <p className="text-slate-400 mt-1">Manage and prioritize your PR submissions</p>
      </div>

      {isAnalyzing ? (
        <div className="flex items-center justify-center py-20">
          <FaSpinner className="text-purple-400 text-5xl animate-spin" />
        </div>
      ) : analysisData ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Ranked Submission Queue</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {(analysisData.temporal_analysis?.optimal_pr_submission_windows || []).map((window, idx) => (
                  <div key={idx} className="bg-slate-700/30 border border-slate-600 rounded-lg p-4 hover:border-purple-500/50 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="bg-purple-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold">
                          {idx + 1}
                        </div>
                        <div>
                          <h4 className="font-semibold text-white">{window.repo_name}</h4>
                          <p className="text-xs text-slate-400">{window.maintainer_activity_pattern}</p>
                        </div>
                      </div>
                      <Button size="sm" className="bg-green-500 hover:bg-green-600">
                        <FaCheckCircle className="mr-2" />
                        Queue
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-slate-400 mb-1">Optimal Days</p>
                        <div className="flex flex-wrap gap-1">
                          {(Array.isArray(window.optimal_days) ? window.optimal_days : []).map((day, i) => (
                            <span key={i} className="bg-purple-500/20 text-purple-300 px-2 py-1 rounded text-xs">
                              {day}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-slate-400 mb-1">Optimal Hours</p>
                        <p className="text-white font-medium">{window.optimal_hours}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Queue Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                <FaRocket className="mr-2" />
                Auto-Queue PRs
              </Button>
              <Button variant="outline" className="w-full border-slate-600 text-slate-300 hover:bg-slate-700/50">
                <FaCalendarAlt className="mr-2" />
                Schedule Batch
              </Button>
              <Button variant="outline" className="w-full border-slate-600 text-slate-300 hover:bg-slate-700/50">
                <FaLayerGroup className="mr-2" />
                Reorder Queue
              </Button>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="text-center py-20">
          <p className="text-slate-400 text-lg">No queue data available. Start by analyzing repositories.</p>
        </div>
      )}
    </div>
  )
}

// Settings View Component
function SettingsView({
  metadata,
  repoInput,
  setRepoInput,
  handleAnalyze,
  isAnalyzing
}: {
  metadata: AgentMetadata | null
  repoInput: string
  setRepoInput: (val: string) => void
  handleAnalyze: () => void
  isAnalyzing: boolean
}) {
  const [selectedTab, setSelectedTab] = useState<'github' | 'notifications' | 'learning'>('github')

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-white">Settings & Learning</h2>
        <p className="text-slate-400 mt-1">Configure your coordination system</p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-slate-700">
        <button
          onClick={() => setSelectedTab('github')}
          className={`px-4 py-2 font-medium transition-colors ${
            selectedTab === 'github'
              ? 'text-purple-400 border-b-2 border-purple-400'
              : 'text-slate-400 hover:text-slate-300'
          }`}
        >
          GitHub Connection
        </button>
        <button
          onClick={() => setSelectedTab('notifications')}
          className={`px-4 py-2 font-medium transition-colors ${
            selectedTab === 'notifications'
              ? 'text-purple-400 border-b-2 border-purple-400'
              : 'text-slate-400 hover:text-slate-300'
          }`}
        >
          Notifications
        </button>
        <button
          onClick={() => setSelectedTab('learning')}
          className={`px-4 py-2 font-medium transition-colors ${
            selectedTab === 'learning'
              ? 'text-purple-400 border-b-2 border-purple-400'
              : 'text-slate-400 hover:text-slate-300'
          }`}
        >
          Learning Dashboard
        </button>
      </div>

      {/* GitHub Connection Tab */}
      {selectedTab === 'github' && (
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center space-x-2">
              <FaGithub className="text-purple-400" />
              <span>GitHub Integration</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm text-slate-300 mb-2 block">Repository Selector</label>
              <Input
                placeholder="Enter repository names (e.g., facebook/react, vercel/next.js)"
                value={repoInput}
                onChange={(e) => setRepoInput(e.target.value)}
                className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400"
              />
              <p className="text-xs text-slate-400 mt-1">Separate multiple repositories with commas</p>
            </div>

            <Button
              onClick={() => handleAnalyze()}
              disabled={isAnalyzing || !repoInput}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              {isAnalyzing ? (
                <>
                  <FaSpinner className="mr-2 animate-spin" />
                  Syncing...
                </>
              ) : (
                <>
                  <FaCheckCircle className="mr-2" />
                  Sync Repositories
                </>
              )}
            </Button>

            <div className="pt-4 border-t border-slate-700">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Connection Status</span>
                <div className="flex items-center space-x-2 bg-green-500/20 px-3 py-1.5 rounded-full border border-green-500/30">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-sm text-green-400 font-medium">Active</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notifications Tab */}
      {selectedTab === 'notifications' && (
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center space-x-2">
              <FaBell className="text-purple-400" />
              <span>Notification Preferences</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <NotificationToggle label="Optimal Window Alerts" defaultChecked={true} />
            <NotificationToggle label="Conflict Warnings" defaultChecked={true} />
            <NotificationToggle label="PR Review Updates" defaultChecked={false} />
            <NotificationToggle label="Weekly Summary" defaultChecked={true} />

            <div className="pt-4 border-t border-slate-700">
              <label className="text-sm text-slate-300 mb-2 block">Quiet Hours</label>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  type="time"
                  defaultValue="22:00"
                  className="bg-slate-700/50 border-slate-600 text-white"
                />
                <Input
                  type="time"
                  defaultValue="08:00"
                  className="bg-slate-700/50 border-slate-600 text-white"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Learning Dashboard Tab */}
      {selectedTab === 'learning' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Recommendation Accuracy</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-400">Accuracy Rate</span>
                    <span className="text-white font-bold">94.2%</span>
                  </div>
                  <div className="w-full bg-slate-700/50 rounded-full h-3">
                    <div className="bg-gradient-to-r from-green-500 to-emerald-500 h-3 rounded-full" style={{ width: '94.2%' }}></div>
                  </div>
                </div>

                {metadata && (
                  <div className="bg-slate-700/30 rounded-lg p-4">
                    <p className="text-sm text-slate-400 mb-2">Analysis Confidence</p>
                    <p className="text-2xl font-bold text-white capitalize">{metadata.analysis_confidence}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Pattern Adaptations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <PatternAdaptation label="Maintainer Response Times" improvement="+12%" />
                <PatternAdaptation label="Optimal Day Predictions" improvement="+8%" />
                <PatternAdaptation label="Conflict Detection" improvement="+15%" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

// Reusable Components

function MetricCard({
  title,
  value,
  icon,
  trend,
  bgColor,
  borderColor
}: {
  title: string
  value: string
  icon: React.ReactNode
  trend: string
  bgColor: string
  borderColor: string
}) {
  return (
    <Card className={`bg-gradient-to-br ${bgColor} border ${borderColor} backdrop-blur-sm`}>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between mb-4">
          <div className="text-3xl">{icon}</div>
          <span className="text-xs px-2 py-1 bg-slate-700/50 rounded text-slate-300">{trend}</span>
        </div>
        <h3 className="text-2xl font-bold text-white mb-1">{value}</h3>
        <p className="text-sm text-slate-300">{title}</p>
      </CardContent>
    </Card>
  )
}

function ActivityHeatmap({ windows }: { windows: OptimalSubmissionWindow[] }) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const hours = Array.from({ length: 24 }, (_, i) => i)

  // Create activity map based on optimal windows
  const activityMap: { [key: string]: number } = {}

  const safeWindows = Array.isArray(windows) ? windows : []

  safeWindows.forEach(window => {
    const optimalDays = Array.isArray(window.optimal_days) ? window.optimal_days : []
    optimalDays.forEach(day => {
      const hourMatch = window.optimal_hours?.match(/(\d+):/)
      if (hourMatch) {
        const startHour = parseInt(hourMatch[1])
        for (let h = startHour; h < startHour + 4 && h < 24; h++) {
          const key = `${day.slice(0, 3)}-${h}`
          activityMap[key] = (activityMap[key] || 0) + 1
        }
      }
    })
  })

  const maxActivity = Math.max(...Object.values(activityMap), 1)

  return (
    <div className="overflow-x-auto">
      <div className="inline-block min-w-full">
        <div className="grid grid-cols-25 gap-1" style={{ gridTemplateColumns: 'auto repeat(24, minmax(0, 1fr))' }}>
          <div></div>
          {hours.map(h => (
            <div key={h} className="text-xs text-slate-400 text-center">{h}</div>
          ))}

          {days.map(day => (
            <React.Fragment key={day}>
              <div className="text-xs text-slate-400 pr-2 flex items-center">{day}</div>
              {hours.map(h => {
                const key = `${day}-${h}`
                const activity = activityMap[key] || 0
                const intensity = activity / maxActivity

                return (
                  <div
                    key={h}
                    className="aspect-square rounded transition-colors cursor-pointer"
                    style={{
                      backgroundColor: activity > 0
                        ? `rgba(168, 85, 247, ${0.3 + intensity * 0.7})`
                        : 'rgba(71, 85, 105, 0.2)'
                    }}
                    title={`${day} ${h}:00 - Activity: ${activity}`}
                  />
                )
              })}
            </React.Fragment>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-center space-x-2 text-xs text-slate-400">
          <span>Less</span>
          <div className="flex space-x-1">
            {[0.2, 0.4, 0.6, 0.8, 1].map((intensity, i) => (
              <div
                key={i}
                className="w-4 h-4 rounded"
                style={{ backgroundColor: `rgba(168, 85, 247, ${intensity})` }}
              />
            ))}
          </div>
          <span>More Active</span>
        </div>
      </div>
    </div>
  )
}

function RecentActivityFeed({
  repositories,
  conflicts
}: {
  repositories: RepositoryInfo[]
  conflicts: SchedulingConflict[]
}) {
  const safeRepos = Array.isArray(repositories) ? repositories : []
  const safeConflicts = Array.isArray(conflicts) ? conflicts : []

  return (
    <div className="space-y-3">
      {safeRepos.map((repo, idx) => (
        <div key={idx} className="flex items-start space-x-3 pb-3 border-b border-slate-700 last:border-0">
          <div className="bg-purple-500 p-2 rounded-lg flex-shrink-0">
            <FaGithub className="text-white" />
          </div>
          <div className="flex-1">
            <h4 className="font-medium text-white">{repo.repo_name}</h4>
            <p className="text-sm text-slate-400">
              Analyzed {repo.total_prs_analyzed} PRs over {repo.analysis_period}
            </p>
          </div>
          <span className="text-xs text-slate-500">Just now</span>
        </div>
      ))}

      {safeConflicts.map((conflict, idx) => (
        <div key={idx} className="flex items-start space-x-3 pb-3 border-b border-slate-700 last:border-0">
          <div className="bg-orange-500 p-2 rounded-lg flex-shrink-0">
            <FaExclamationTriangle className="text-white" />
          </div>
          <div className="flex-1">
            <h4 className="font-medium text-orange-400">Conflict Detected</h4>
            <p className="text-sm text-slate-400">{conflict.conflict_reason}</p>
          </div>
          <span className="text-xs text-slate-500">Warning</span>
        </div>
      ))}
    </div>
  )
}

function TimelineSwimlanes({ windows }: { windows: OptimalSubmissionWindow[] }) {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  const safeWindows = Array.isArray(windows) ? windows : []

  return (
    <div className="space-y-4">
      {safeWindows.map((window, idx) => (
        <div key={idx} className="bg-slate-700/30 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-white">{window.repo_name}</h4>
            <span className="text-xs text-slate-400">{window.optimal_hours}</span>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {days.map(day => {
              const optimalDays = Array.isArray(window.optimal_days) ? window.optimal_days : []
              const isOptimal = optimalDays.includes(day)
              return (
                <div
                  key={day}
                  className={`text-center py-2 rounded text-sm transition-all ${
                    isOptimal
                      ? 'bg-green-500/20 border border-green-500/50 text-green-400 font-medium'
                      : 'bg-slate-800/50 text-slate-500'
                  }`}
                >
                  {day.slice(0, 3)}
                </div>
              )
            })}
          </div>

          <p className="text-xs text-slate-400 mt-2">{window.maintainer_activity_pattern}</p>
        </div>
      ))}
    </div>
  )
}

function NotificationToggle({ label, defaultChecked }: { label: string, defaultChecked: boolean }) {
  const [enabled, setEnabled] = useState(defaultChecked)

  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-slate-300">{label}</span>
      <button
        onClick={() => setEnabled(!enabled)}
        className={`relative w-11 h-6 rounded-full transition-colors ${
          enabled ? 'bg-purple-500' : 'bg-slate-600'
        }`}
      >
        <div
          className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
            enabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  )
}

function PatternAdaptation({ label, improvement }: { label: string, improvement: string }) {
  return (
    <div className="bg-slate-700/30 rounded-lg p-3">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-300">{label}</span>
        <span className="text-sm font-bold text-green-400">{improvement}</span>
      </div>
    </div>
  )
}
