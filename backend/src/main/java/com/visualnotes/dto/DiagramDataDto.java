package com.visualnotes.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
public class DiagramDataDto {
    private String type;
    private String title;
    private String caption;
    private String rawSvg;
    private Map<String, Object> data;
    private List<String> labels;
    private List<String> annotations;
    private List<DiagramNodeDto> nodes;
    private List<DiagramEdgeDto> edges;

    public DiagramDataDto() {}
    public DiagramDataDto(String type, String title, String caption, String rawSvg,
                          Map<String, Object> data, List<String> labels, List<String> annotations) {
        this.type = type;
        this.title = title;
        this.caption = caption;
        this.rawSvg = rawSvg;
        this.data = data;
        this.labels = labels;
        this.annotations = annotations;
    }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getCaption() { return caption; }
    public void setCaption(String caption) { this.caption = caption; }
    public String getRawSvg() { return rawSvg; }
    public void setRawSvg(String rawSvg) { this.rawSvg = rawSvg; }
    public Map<String, Object> getData() { return data; }
    public void setData(Map<String, Object> data) { this.data = data; }
    public List<String> getLabels() { return labels; }
    public void setLabels(List<String> labels) { this.labels = labels; }
    public List<String> getAnnotations() { return annotations; }
    public void setAnnotations(List<String> annotations) { this.annotations = annotations; }
    public List<DiagramNodeDto> getNodes() { return nodes; }
    public void setNodes(List<DiagramNodeDto> nodes) { this.nodes = nodes; }
    public List<DiagramEdgeDto> getEdges() { return edges; }
    public void setEdges(List<DiagramEdgeDto> edges) { this.edges = edges; }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class DiagramNodeDto {
        private String id;
        private String label;
        private String sublabel;
        private String role;

        public DiagramNodeDto() {}
        public DiagramNodeDto(String id, String label, String sublabel, String role) {
            this.id = id;
            this.label = label;
            this.sublabel = sublabel;
            this.role = role;
        }

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getLabel() { return label; }
        public void setLabel(String label) { this.label = label; }
        public String getSublabel() { return sublabel; }
        public void setSublabel(String sublabel) { this.sublabel = sublabel; }
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class DiagramEdgeDto {
        private String from;
        private String to;
        private String label;

        public DiagramEdgeDto() {}
        public DiagramEdgeDto(String from, String to, String label) {
            this.from = from;
            this.to = to;
            this.label = label;
        }

        public String getFrom() { return from; }
        public void setFrom(String from) { this.from = from; }
        public String getTo() { return to; }
        public void setTo(String to) { this.to = to; }
        public String getLabel() { return label; }
        public void setLabel(String label) { this.label = label; }
    }

    public static Builder builder() { return new Builder(); }
    public static class Builder {
        private String type;
        private String title;
        private String caption;
        private String rawSvg;
        private Map<String, Object> data;
        private List<String> labels;
        private List<String> annotations;
        private List<DiagramNodeDto> nodes;
        private List<DiagramEdgeDto> edges;

        public Builder type(String type) { this.type = type; return this; }
        public Builder title(String title) { this.title = title; return this; }
        public Builder caption(String caption) { this.caption = caption; return this; }
        public Builder rawSvg(String rawSvg) { this.rawSvg = rawSvg; return this; }
        public Builder data(Map<String, Object> data) { this.data = data; return this; }
        public Builder labels(List<String> labels) { this.labels = labels; return this; }
        public Builder annotations(List<String> annotations) { this.annotations = annotations; return this; }
        public Builder nodes(List<DiagramNodeDto> nodes) { this.nodes = nodes; return this; }
        public Builder edges(List<DiagramEdgeDto> edges) { this.edges = edges; return this; }

        public DiagramDataDto build() {
            DiagramDataDto dto = new DiagramDataDto(type, title, caption, rawSvg, data, labels, annotations);
            dto.setNodes(nodes);
            dto.setEdges(edges);
            return dto;
        }
    }
}
